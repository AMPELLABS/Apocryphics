# Scripts behind conjectures 043, 047, 048 and 049

Each folder holds the scripts that a page on apocryphics.dev names, with the printout of each script beside it under the same name. Nobody outside the project has reviewed them.

You need Python 3 with numpy, sympy, mpmath and networkx. The printouts were made with numpy 2.5.3, sympy 1.14.0, mpmath 1.3.0 and networkx 3.7. Go into a folder and run a script from there, for example

    cd 048
    python3 proof_check.py

Most scripts finish in a few minutes. The slow ones are `zoo_endless.py`, `in_step.py`, `four_d_minus_two.py` and `cross_polytope_basis.py` in 043, which can take about ten minutes each.

| Page | Scripts |
|---|---|
| [043](https://apocryphics.dev/plates/043/) | `cross_polytope_basis.py` checks the proof of 4d − 2, `four_d_minus_two.py` solves for the setting exactly, and `zoo_finite.py`, `zoo_endless.py` and `in_step.py` make the census |
| [047](https://apocryphics.dev/plates/047/) | `ways.py` runs ways of making things on each other and prints what each pairing leaves, `walls.py` measures how well two opposite messages can be told apart behind several complete walls, and `unplaced_walls.py` finds the orders that block although no wall has a fixed place |
| [048](https://apocryphics.dev/plates/048/) | `proof_check.py` checks the steps of the proof, `count_check.py` counts again with separate code, and `cds_check.py`, `closed_form.py`, `sets_check.py`, `signed.py` and `walls_rule.py` make the numbers on the page |
| [049](https://apocryphics.dev/plates/049/) | `speeds.py` works out the numbers for two speed limits side by side, from the sizes of weak gravity in textbooks |

## License

The scripts and printouts in this folder are under the [MIT license](LICENSE). It covers this folder only. The pages of the site keep the terms at the foot of each page.
