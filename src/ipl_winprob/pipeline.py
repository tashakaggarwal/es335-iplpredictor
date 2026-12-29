"""End-to-end training pipeline for the IPL 2027 Chase Win Probability Predictor.

Trains on ALL available IPL seasons (2008-2026) with recency weighting, fits the
count-weighted empirical DLS resource curve across all seasons, applies official
IPL 2027 squads, and exports site/data/site_data.json for zero-backend browser inference.
"""

import argparse
import json
import sys
from pathlib import Path

import numpy as np

from .constants import FEATURE_GROUPS
from .export import export_production_site_data
from .features import build_features
from .models import make_logreg, recency_weights, weighted_grouped_cv
from .parse import build_serving_player_profiles, parse_directory
from .squads_2027 import apply_ipl_2027_squads

LABEL = "chasing_team_won"
CORE_DERIVED_FEATURES = FEATURE_GROUPS["core"] + FEATURE_GROUPS["derived"]


def _load_full_name_map(repo_root: Path) -> dict:
    scripts_dir = repo_root / "scripts"
    if str(scripts_dir) not in sys.path:
        sys.path.insert(0, str(scripts_dir))
    try:
        from player_names import PLAYER_FULL_NAMES  # type: ignore

        return dict(PLAYER_FULL_NAMES)
    except Exception:
        return {}


def run_pipeline(
    repo_root: Path,
    recency_decay: float = 0.08,
) -> dict:
    raw_dir = repo_root / "data" / "raw"
    parsed_dir = repo_root / "data" / "parsed"
    feat_dir = repo_root / "data" / "features"
    for d in (parsed_dir, feat_dir):
        d.mkdir(parents=True, exist_ok=True)

    print("[1/4] Parsing Cricsheet IPL JSON archive (ball-by-ball, all seasons) ...")
    overs_df, first_df, log_df, balls_df = parse_directory(raw_dir, include_balls=True)
    overs_df.to_csv(parsed_dir / "overs.csv", index=False)
    balls_df.to_csv(parsed_dir / "balls.csv", index=False)
    first_df.to_csv(parsed_dir / "first_innings_states.csv", index=False)
    log_df.to_csv(parsed_dir / "match_log.csv", index=False)
    min_s, max_s = int(balls_df["season"].min()), int(balls_df["season"].max())
    print(f"      Kept {balls_df['match_id'].nunique()} matches ({min_s}-{max_s}) | {len(balls_df):,} ball-by-ball rows")

    print("[2/4] Building player serving profiles & applying official IPL 2027 squads ...")
    full_name_map = _load_full_name_map(repo_root)
    profiles = apply_ipl_2027_squads(build_serving_player_profiles(raw_dir, full_name_map=full_name_map))
    (parsed_dir / "player_profiles.json").write_text(json.dumps(profiles, indent=2), encoding="utf-8")

    print("[3/4] Engineering ball-by-ball features across all seasons & fitting full-data DLS curve ...")
    feat_df, dls_params = build_features(
        balls_df,
        first_df,
        dls_fit_before_season=max_s + 1,
        verify_leakage=True,
    )
    feat_df.to_csv(feat_dir / "features_all.csv", index=False)
    (feat_dir / "dls_params.json").write_text(json.dumps(dls_params, indent=2), encoding="utf-8")

    print("[4/4] Tuning regularization via grouped CV & fitting ball-by-ball models on 100% of data ...")
    y_all = feat_df[LABEL].to_numpy()
    groups_all = feat_df["match_id"].to_numpy()
    w_all = recency_weights(feat_df["season"].to_numpy(), decay=recency_decay)
    best_lr_p, lr_cv, _ = weighted_grouped_cv(
        lambda p: make_logreg(CORE_DERIVED_FEATURES, C=p["C"]),
        {"C": list(np.logspace(-3, 2, 11))},
        feat_df[CORE_DERIVED_FEATURES],
        y_all,
        groups_all,
        sample_weight=w_all,
    )
    c_val = float(best_lr_p["C"])
    print(f"      Best C={c_val:g} (5-fold match-grouped weighted CV log loss={lr_cv:.4f})")

    site = export_production_site_data(
        features_all_df=feat_df,
        first_innings_df=first_df,
        player_profiles=profiles,
        c_val=c_val,
        recency_decay=recency_decay,
        out_path=repo_root / "site" / "data" / "site_data.json",
    )
    meta = site["meta"]
    print(
        f"Done! Trained on {meta['train_matches']} matches ({meta['fitted_seasons'][0]}-{meta['fitted_seasons'][1]}) "
        f"| parity max_diff={meta['parity_max_diff']:.2e}"
    )
    return site


def main() -> None:
    ap = argparse.ArgumentParser(description="Train IPL 2027 Win Probability models on all available data.")
    ap.add_argument("--root", type=Path, default=Path("."), help="Repository root directory.")
    ap.add_argument("--decay", type=float, default=0.08, help="Annual recency decay rate.")
    args = ap.parse_args()
    run_pipeline(args.root.resolve(), recency_decay=args.decay)


if __name__ == "__main__":
    main()
