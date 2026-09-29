# ExecuTorch Contribution — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

This is a narrow but unusually high-value open-source contribution. It demonstrates root-cause debugging in a production on-device ML runtime, controlled validation on desktop and physical mobile hardware, and a minimal C++ fix.

## Branch and ownership

- Repository is a fork of PyTorch ExecuTorch; do not present it as an Anurag-authored repository.
- Contribution branch: `fix-maxpool2d-backward-zero-init`, head `08de8bab5` (15 September 2026).
- Anurag authored two commits on that branch: the functional fix `efc8221` and a review-requested comment cleanup.

## Work performed

- Diagnosed that `max_pool2d_with_indices_backward` scatter-added only into argmax positions while recycled arena memory left all other positions stale.
- Compared the implementation with ATen, where the corresponding destination is zeroed before accumulation.
- Added a zero-initialization before the portable kernel's accumulation.
- Isolated behavior with identical flags and a single-file change.
- Tested a small Conv2d→MaxPool2d→Linear model and five unaffected model controls.
- Validated on macOS arm64 and a Snapdragon 845 handset.

## Evidence recorded in the commit

- Before the fix, the small CNN produced 291 NaN steps out of 300; after it, loss moved from 2.309544 to 0.003952 with no NaNs.
- A larger ResNet-18 silently failed to converge without necessarily producing NaNs, showing why the defect was dangerous.
- The five non-affected controls retained byte-identical loss curves.
- Recorded latency overhead was +0.06% in the reported setup.
- The commit references upstream issue `#21686`; verify final PR/merge status before claiming it was merged upstream.

## Best portfolio story

This is the strongest compact debugging story: a FedLearn mobile-training failure led below application code into a memory-reuse bug in the runtime kernel. The fix was not just plausible; it was bounded with affected and unaffected controls across two hardware environments.

## Safe wording

"Diagnosed and prepared a fix for an ExecuTorch max-pooling backward bug that reused stale gradient memory; validated the correction on macOS arm64 and a Snapdragon 845 handset with affected and negative-control models."

Only say "contributed upstream" or "merged" after verifying the PR's final status.

## Repository actions

1. Link the upstream issue and PR directly from the portfolio case study.
2. Show a tiny before/after loss plot and the nine-line patch.
3. Keep the story under FedLearn/Open Source rather than listing the fork as a standalone product.
