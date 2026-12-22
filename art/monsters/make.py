"""Builds the monsters and writes raw.glb. Names after the command (after -- when run through Blender) rebuild only those"""
import sys, os, pickle, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import bpy, hw_lib, hw_parts, monsters
D = os.path.join(H, 'cache'); os.makedirs(D, exist_ok=True); A = sys.argv; A = A[A.index('--')+1:] if '--' in A else [] if os.path.basename(A[0]).lower().startswith('blender') else A[1:]
have = lambda n: os.path.exists(f'{D}/{n}.pkl')
for n in A or list(monsters.MONSTERS):
    t = time.time(); M = monsters.MONSTERS[n](); M.shade(); M.__dict__.pop('B', None); pickle.dump(M, open(f'{D}/{n}.pkl', 'wb')); print(n, M.tris(), 'triangles', len(M.bones), 'bones', round(time.time()-t, 1), 's')
for n in monsters.MONSTERS:  # the game file needs all of them
    if not have(n): M = monsters.MONSTERS[n](); M.shade(); M.__dict__.pop('B', None); pickle.dump(M, open(f'{D}/{n}.pkl', 'wb'))
hw_lib.write_glb([pickle.load(open(f'{D}/{n}.pkl', 'rb')) for n in monsters.MONSTERS], os.path.join(H, 'raw.glb')); print('wrote raw.glb')
