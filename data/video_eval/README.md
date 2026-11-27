# Video evaluation samples

This folder contains two small demonstration samples from the SDFVD (Small-scale Deepfake Forgery Video Dataset): one original and one face-swapped video. They are for a quick manual demonstration only; two clips are not enough to evaluate detector accuracy or calibrate confidence.

## Files

- `samples/sdfvd_real_v1.mp4` — original / real (source file `sdfvd/videos_real/v1.mp4`)
- `samples/sdfvd_fake_vs1.mp4` — face-swapped / fake (source file `sdfvd/videos_fake/vs1.mp4`)

The sequence numbers identify the corresponding real/fake pair in the public mirror. Results from the detector are experimental screening signals, not proof of authenticity.

## Attribution and license

Source dataset: Kaman, Shilpa; Makandar, Aziz. (2024). *SDFVD: Small-scale Deepfake Forgery Video Dataset*, Version 1. Mendeley Data. https://doi.org/10.17632/bcmkfgct2s.1

Dataset record license: Creative Commons Attribution 4.0 International (CC BY 4.0). Please retain this attribution when redistributing these source clips. The files were downloaded individually from the BitMind public mirror at https://huggingface.co/datasets/bitmind/dataset/tree/main/sdfvd; the mirror contains the SDFVD files and identifies real videos as `v1.mp4`–`v53.mp4` and fake videos as `vs1.mp4`–`vs53.mp4`.
