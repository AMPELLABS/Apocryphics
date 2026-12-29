"""047. Do walls with no definite place ever block? The rule of 048 over 0/1 arithmetic, and a direct sum over every hidden move for up to four walls."""
from itertools import permutations,product
import numpy as np
P=[np.eye(2,dtype=complex),np.array([[0,1],[1,0]],complex),np.array([[0,-1j],[1j,0]]),np.diag([1,-1]).astype(complex)]
def signal(o1,o2):
    n=len(o1);out=[]
    for r in (np.diag([1,0]),np.diag([0,1]),np.ones((2,2))/2,np.array([[1,-1j],[1j,1]])/2):
        S=np.zeros((4,4),complex)
        for g in product(range(4),repeat=n):
            U=np.eye(2,dtype=complex);V=U
            for i in o1:U=P[g[i]]@U
            for i in o2:V=P[g[i]]@V
            K=np.block([[U,np.zeros((2,2))],[np.zeros((2,2)),V]])
            S+=K@np.kron(np.ones((2,2))/2,r)@K.conj().T/4**n
        out.append(S)
    return max(np.abs(out[0]-out[1]).max(),np.abs(out[2]-out[3]).max())
for n in (2,3,4,5):
    I=tuple(range(n));noplace=0;block=0;ex=None
    for q in permutations(I):
        pos={x:i for i,x in enumerate(q)}
        deg=[sum((i<j)!=(pos[i]<pos[j]) for j in I if j!=i) for i in I]
        if min(deg)==0: continue
        noplace+=1
        A=[[int(i!=j and (i<j)!=(pos[i]<pos[j])) for j in I] for i in I]
        op=any(all(sum(A[i][j] for j in I if s>>j&1)%2 for i in I) for s in range(2**n))
        if not op:
            block+=1
            if ex is None: ex=q
    print(n,'orders with every wall unplaced',noplace,'of which block',block,'example',ex, 'direct signal',signal(I,ex) if ex and n<5 else None)
print('open example check n=2',signal((0,1),(1,0)))
