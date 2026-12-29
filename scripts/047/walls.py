"""047 part 5. Many complete walls with no order among them. How well two opposite messages can be told apart behind n walls."""
import numpy as np
from itertools import permutations, product
def orders(n, fam):
    if fam == 'every': return list(permutations(range(n)))
    if fam == 'circle': return [tuple((i+j) % n for j in range(n)) for i in range(n)]
    O = [(0,)]
    for m in range(1, n): O = [o+(m,) for o in O] + [(m,)+o for o in O]
    return O
def told(n, fam, sample=None):
    O = np.array(orders(n, fam)); pos = np.argsort(O, axis=1); C = np.array(list(product(range(4), repeat=n)), dtype=np.int8)
    x, z = C & 1, C >> 1                                            # each wall is an even mix of the four Pauli moves; moves commute up to sign
    U = np.zeros((len(O), len(C)), dtype=np.int32)
    for i in range(n):
        for j in range(i+1, n): U += np.outer(pos[:, i] > pos[:, j], (x[:, i]*z[:, j] + z[:, i]*x[:, j]) & 1)
    U = 1.-2.*(U & 1); chi = 1.-2.*(x.sum(1) & 1)                   # chi: does the total move flip the message
    M = (U*chi) @ U.T / len(C) / len(O); return np.abs(np.linalg.eigvalsh(M)).sum()
for fam, ns in (('nested', range(2, 9)), ('circle', range(2, 9)), ('every', range(2, 7))):
    print(f"  {fam:8s}", "  ".join(f"{n}: {told(n, fam):.5f}" for n in ns), flush=True)
