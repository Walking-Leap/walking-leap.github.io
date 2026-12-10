/* Brik's efficiency numbers, copied by hand from the report (comp-765-project/report):
   figures/table_efficiency.tex, figures/table_profile.tex and Sec. "Compute and data efficiency".
   One seed per method, four hours on one H100. null = never reached. */
window.BRIK_EFF = {
  /* [method, steps in 4 h (M), updates in 4 h (k), forward 90%: hours, steps (M), back 90%: hours, steps (M)] */
  efficiency: [
    ['SuperMimic', 177, 22, 1.5, 66, 2.4, 106],
    ['PPO', 948, 193, 0.4, 88, 0.7, 174],
    ['FastSAC', 410, 800, null, null, 1.3, 133],
    ['SAC', 786, 383, null, null, 2.5, 503],
    ['TD3', 658, 321, null, null, null, null],
    ['FastTD3', 497, 242, null, null, null, null],
    ['TD3+Ref', 674, 329, 0.9, 151, null, null],
    ['FastTD3+Ref', 667, 325, 1.6, 270, 1.5, 241]
  ],
  /* share of one SuperMimic iteration (0.60 s, 4,096 hands, one H100), in % */
  iteration: [
    ['Fit the world model', 37],
    ['Policy update through the model', 34],
    ['Simulation (collect)', 22],
    ['Critic', 7]
  ]
};
