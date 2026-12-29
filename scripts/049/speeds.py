"""049. Two speed limits side by side. A thing held in two places near a heavy one runs under two speed limits in one run. All sizes from textbook weak gravity."""
import numpy as np
G, hbar, c, eV = 6.6743e-11, 1.054571817e-34, 2.99792458e8, 1.602176634e-19
def shared(phase):
    """how entangled (0 to 1) two things become when each is in two places and one of the four pairings gains this phase"""
    v = np.array([1, 1, 1, np.exp(1j*phase)])/2; return 2*abs(v[0]*v[3]-v[1]*v[2])
def phase_through_c(M, m, r, T, c): share = G*M/(r*c*c); beats = m*c*c*T/hbar; return beats*share, share, beats
print("1. the speed limit drops out: M = m = 1e-14 kg, r = 0.2 mm, T = 2.5 s")
for k in (.1, 1, 10): p, s, b = phase_through_c(1e-14, 1e-14, 2e-4, 2.5, k*c); print(f"   c times {k:4}: clock slowed by {s:.2e}, speed limit lowered by {2*s:.2e}, beats {b:.2e}, phase {p:.4f}, entanglement {shared(p):.4f}")
print("   time for a phase of 1:", round(hbar*2e-4/(G*1e-28), 2), "s")
print("2. already done. One neutron at two heights, 1975 sizes: loop 10 square cm, wavelength 1.445 angstrom")
m = 1.67492750e-27; v = 2*np.pi*hbar/(m*1.445e-10); A = 1e-3; L = H = A**.5; p = m*9.81*A/(hbar*v)
print(f"   the two clocks differ by {9.81*H/c**2:.2e}, beats {m*c*c*(L/v)/hbar:.2e}, phase {p:.1f} = product {9.81*H/c**2*m*c*c*(L/v)/hbar:.1f}")
print("3. smallest change of a clock's rate told apart (phase 1), by thing and time")
for name, m, T in (("electron, 1 ms", 9.109e-31, 1e-3), ("neutron, 12 microseconds", 1.675e-27, 1.2e-5), ("rubidium atom, 1 s", 1.443e-25, 1), ("speck of 1e-14 kg, 1 s", 1e-14, 1)): print(f"   {name:26} {hbar/(m*c*c*T):.1e}")
print("4. for the order of two events to lose its place, the clock's energy spread stands where the whole mass stood")
for M in (1e-14, 2.18e-8):
    for dE in (1.6, 1e9): print(f"   heavy thing {M:.1e} kg at 0.2 mm, clock spread {dE:.1e} eV: time for a phase of 1 is {hbar*2e-4/(G*M*dE*eV/c**2):.1e} s")
