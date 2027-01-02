# Apocryphics

Push a steel ruler a little and it curves. Let go and it springs back. Push it too far and it snaps. Apocryphics treats the rules of mathematics and physics the same way. We take a rule that everybody trusts, bend one part of it, and write down what gives way.

The site is [apocryphics.dev](https://apocryphics.dev). It holds 51 conjectures, 14 open problems with a first move for each, and an atlas of how the ideas connect. This repository is where the work happens, and it holds the whole site and the scripts that have been published so far.

Nobody outside the project has reviewed the conjectures. A refutation is as welcome as a proof.

## Where to start

- **Pick a problem.** The [open problems](https://apocryphics.dev/#problems) each say what is known, what would settle the question and what to try first.
- **Try to break a claim.** Two of them run [live in your browser](https://apocryphics.dev/tests/), and every conjecture page says what would refute it.
- **Run the numbers again.** The [`scripts`](scripts) folder has the code behind conjectures 043, 047, 048 and 049, with the printout of each script beside it. The scripts for the other conjectures are not here yet.
- **Tell us what you found.** [Open an issue](https://github.com/AMPELLABS/Apocryphics/issues/new?title=To%20Apocryphics) if you want everybody to see it, or write to submit@apocryphics.dev if you don't. [What to send](https://apocryphics.dev/submit/) is a short list. Corrections and questions count too.

If your result holds up when it is checked, the page says so, with the date and a link to your work, and with your name if you want it there. Your work stays yours.

## Run a script

You need Python 3. From the top of this repository:

    python3 -m venv .venv
    .venv/bin/pip install -r scripts/requirements.txt
    .venv/bin/python scripts/048/proof_check.py

Compare what it prints with `proof_check.txt` in the same folder as the script. [`scripts/README.md`](scripts/README.md) says what each script does and how long the slow ones take.

## Run the site

There is no build step. From the top of this repository, run `python3 -m http.server` and open http://localhost:8000.

| Folder | What is in it |
|---|---|
| `plates/` | One page for each conjecture, in plain language and in full |
| `atlas/` | The map of ideas. Its data is in `assets/atlas-data.js` |
| `one-plus-one/` | The ruler that slides to any answer |
| `tests/` | The two claims you can try to break in the browser |
| `scripts/` | The code and printouts behind four of the conjectures |

## Who made it

Apocryphics is by Theo Harper. Theo asks the questions and decides the direction. Theo and AI, mainly Claude, wrote it together, and AI did much of the calculating and coding.

## Rights

The scripts are under the [MIT license](scripts/LICENSE). The pages are © 2026 Theo Harper, all rights reserved. They are free to read, share and use with credit for anything non-commercial. Selling them, or using them in anything that makes money, needs express written consent from Theo Harper.
