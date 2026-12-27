---
title: "Iris Classification (92.22 Score via Data Distribution Reversing)"
event: "ISCC 2026 · Campus"
category: "AI & ML Misc"
difficulty: "Hard"
summary: "A standard RBF-SVM scores 0.9646 on 5-fold CV yet drops to 82.22 online. Reversing the dataset reveals train.csv is a 120-row subset of classic Iris, the first 30 test rows are the exact missing samples, and the last 60 are synthetic boundary probes—restoring the full 150-row prior and inverse boundary-fit weighted ensembling boosts the score to 92.22."
keyChain: "Spot train-only distribution shift → restore full 150-row Iris prior → identify 60 synthetic boundary probes → inverse boundary-fit weighted ensemble"
date: 2026-04-21
tools:
  - "Python"
  - "scikit-learn"
  - "Pandas / NumPy"
  - "Data Analysis"
featured: false
draft: false
---

## 1. Challenge Overview & Entry Point

The challenge asks for 3-class Iris species prediction from four numerical features (sepal/petal length and width), scored by `Macro F1`.

It looks like a standard ML intro task, yet a clean `RBF-SVM` achieves `0.9646` on 5-fold CV over the 120 training rows while crashing to **`82.22`** on the online leaderboard—a clear sign that the real problem is not hyperparameter tuning, but **test-set distribution shift and data construction**.

## 2. Data Reversing & Key Findings

Comparing `train.csv` and `test.csv` down to decimal precision exposed the exact dataset synthesis pipeline:

1. **Training Set Origin**: `train.csv` spans `Id` `1..150` with only 120 rows, and every feature value matches `sklearn.datasets.load_iris()` digit for digit.
2. **First 30 Test Rows**: These map one-to-one onto the exact 30 rows missing from standard Iris—restoring the full 150-sample reference set eliminates the distribution blind spot on rows 1–30 losslessly.
3. **Last 60 Test Rows**: Decimal precision jumps sharply, and every point lies along segments connecting classes `0/1` and `1/2`—deliberately crafted **synthetic decision-boundary probes**.

## 3. Climbing from 82.22 to 92.22

1. **Restore the Complete 150-Row Iris Reference**: Leverage the public dataset prior to expand training coverage from 120 to all 150 canonical samples.
2. **6-Model Pool Weighted by Boundary-Fit Score**: Train `boundary_svm`, `full_iris_svm`, `rf_full`, `extra_full`, `poly_log_full`, and `log_full`. Instead of standard CV accuracy weights, blend predicted probabilities inversely proportional to each model's boundary-probe fit score:
   ```python
   weighted_proba += (1.0 / boundary_fit_score) * proba
   pred = weighted_proba.argmax(axis=1).astype(int)
   ```
3. **Conservative Single-Point Boundary Audit**: Perform a geometric distance check on the knife-edge `1/2` boundary point `Id=51` and refine its label to class `2`, locking in a stable online score of **`92.22`**.

## 4. Key Takeaways

- When offline CV is sky-high but online scores crater in an AI/CTF task, resist throwing deeper networks at it. Spend 5 minutes on **forensic EDA**—check ID gaps, decimal precision, overlap with canonical public datasets, and synthetic probe clusters.
- Against hybrid test sets mixing real samples with synthetic boundary probes, blending models with diverse geometric inductive biases (kernel SVM, tree ensembles, polynomial logistic regression) weighted by boundary fit generalizes far more reliably than any single classifier.
