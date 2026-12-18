"""Blender 4.x: render original, project-specific glass sculptures.
Run: blender -b -t 8 --python scripts/render-liquid-art.py -- --output public/filmes
The renders are abstract visual identity, not screenshots of applications.
"""
import argparse, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

parser=argparse.ArgumentParser()
parser.add_argument('--output',type=Path,default=Path('public/filmes'))
parser.add_argument('--projects',nargs='+',default=['sales','opslens','blast','salinha','blohshos','replica'])
parser.add_argument('--size',type=int,default=840)
parser.add_argument('--samples',type=int,default=40)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
args.output.mkdir(parents=True,exist_ok=True)
colors={'sales':(.18,1,.30),'opslens':(.31,1,.67),'blast':(.65,.53,1),'salinha':(.62,.97,.39),'blohshos':(.28,.67,1),'replica':(1,.53,.28)}

def aim(ob,target):
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()

def principled(name,c,trans=.82,rough=.115,metal=.05):
    m=bpy.data.materials.new(name);m.use_nodes=True
    n=m.node_tree.nodes.get('Principled BSDF')
    n.inputs['Base Color'].default_value=(*c,1)
    n.inputs['Transmission Weight'].default_value=trans
    n.inputs['Roughness'].default_value=rough
    n.inputs['IOR'].default_value=1.46
    n.inputs['Metallic'].default_value=metal
    n.inputs['Coat Weight'].default_value=.45
    n.inputs['Coat Roughness'].default_value=.08
    return m

def smooth(ob,mat):
    ob.data.materials.append(mat)
    if ob.type=='MESH':
        for p in ob.data.polygons:p.use_smooth=True
    return ob

def tube(name,pts,r,mat,cyclic=False):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=32
    c.bevel_depth=r;c.bevel_resolution=7;c.use_fill_caps=True
    s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,co in zip(s.points,pts):p.co=(*co,1)
    s.use_cyclic_u=cyclic
    ob=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(ob)
    return smooth(ob,mat)
def orb(name,loc,rad,mat,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=rad,location=loc)
    ob=bpy.context.object;ob.name=name;ob.scale=scale
    return smooth(ob,mat)
def block(name,loc,scale,mat,rot=(0,0,0),bevel=.17):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    ob=bpy.context.object;ob.name=name;ob.scale=scale;ob.rotation_euler=rot
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=ob.modifiers.new('Polished radius','BEVEL');mod.width=bevel;mod.segments=6
    mod=ob.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return smooth(ob,mat)
def loop(name,r,minor,z,mat,tilt=0,phase=0):
    pts=[]
    for i in range(192):
        a=math.tau*i/192
        rr=r+.09*math.sin(3*a+phase)
        pts.append((rr*math.cos(a),rr*math.sin(a)*math.cos(tilt)-z*math.sin(tilt),rr*math.sin(a)*math.sin(tilt)+z*math.cos(tilt)+.17*math.sin(2*a+phase)))
    return tube(name,pts,minor,mat,True)
def area(name,loc,target,color,power,size,size_y=None):
    l=bpy.data.lights.new(name,'AREA');l.color=color;l.energy=power;l.shape='RECTANGLE' if size_y else 'DISK';l.size=size
    if size_y:l.size_y=size_y
    ob=bpy.data.objects.new(name,l);bpy.context.collection.objects.link(ob);ob.location=loc;aim(ob,target)
def emitter(name,loc,target,color,size,scale):
    # Studio light cards appear in reflected/refracted rays, not direct camera.
    bpy.ops.mesh.primitive_plane_add(size=size,location=loc)
    ob=bpy.context.object;ob.name=name;ob.scale=scale;aim(ob,target)
    ob.visible_camera=False;ob.visible_shadow=False
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(*color,1);em.inputs[1].default_value=3.5;m.node_tree.links.new(em.outputs[0],out.inputs[0]);ob.data.materials.append(m)

def build(id,mat,clear,solid):
    if id=='sales':
        # Branching liquid tendrils form an organic network / opportunity map.
        nodes=[(-1.35,-.4,-.5),(-.8,.4,1.17),(.25,-.25,.25),(1.38,.15,.8),(1.1,-.6,-.85),(-.35,.48,-1.05)]
        for i,(a,b) in enumerate([(0,1),(0,2),(0,5),(1,2),(1,3),(2,3),(2,4),(2,5),(3,4),(4,5)]):
            A=Vector(nodes[a]);B=Vector(nodes[b]);mid=(A+B)/2+Vector((.12*math.sin(i),.55*math.cos(i*2),.18*math.sin(i*3)))
            pts=[tuple((1-u)**2*A+2*u*(1-u)*mid+u*u*B) for u in [j/35 for j in range(36)]]
            tube('liquid bridge',pts,.115 if i%2 else .17,mat if i%3 else clear)
        for i,c in enumerate(nodes):orb('glass node',c,.39 if i==2 else .26,mat if i%2 else clear)
    elif id=='opslens':
        loop('Signal lens A',1.2,.205,0,mat,math.radians(62),0)
        ob=loop('Signal lens B',1.2,.17,0,clear,math.radians(-62),1);ob.rotation_euler.z=math.radians(55)
        orb('Optical core',(0,0,0),.7,mat,(1,.44,1))
        loop('Inner lens',.73,.10,0,solid,math.radians(90),0)
    elif id=='blast':
        for i,(x,z) in enumerate([(-1,-.5),(0,-.5),(1,-.5),(0,.5),(0,1.5)]):
            block('Fitted glass block',(x*.85,.14*math.sin(i),z*.8-.34),(.79,.79,.79),mat if i%2 else clear,rot=(.12*math.sin(i),.06*math.cos(i),.10*math.sin(2*i)),bevel=.19)
        block('Floating block',(1.24,-.16,.86),(.73,.73,.73),mat,rot=(.30,.38,.25),bevel=.19)
    elif id=='salinha':
        # Two softened bent tubes: a terminal chevron and underscore.
        # Bezier-like smooth corner represented by dense curved samples.
        s=[]
        for i in range(81):
            u=i/80;z=.95-1.9*u;x=-.22-1.04*abs(2*u-1)**1.25;y=.23*math.sin(math.pi*u)
            s.append((x,y,z))
        tube('Glass chevron',s,.23,mat)
        for loc in [s[0],s[-1]]:orb('Rounded end',loc,.23,mat)
        tube('Floating prompt',[(.16+j/50*1.23,.10*math.sin(j/50*math.pi),-.66+.12*math.sin(j/50*math.pi)) for j in range(51)],.20,clear)
        orb('Prompt tip',(1.39,0,-.66),.2,clear)
        loop('Ambient compatibility ring',1.66,.08,0,solid,math.radians(83),.5)
    elif id=='blohshos':
        for i in range(4):
            z=(i-1.5)*.68
            block('System layer',(.07*math.sin(i),0,z),(2.48,1.78,.33),mat if i%2 else clear,rot=(.08,.08,math.radians(-22+13*i)),bevel=.16)
        orb('Core',(0,0,1.55),.26,solid)
    elif id=='replica':
        for k in range(3):
            pts=[]
            for i in range(150):
                u=i/149;x=-1.72+3.44*u
                env=math.sin(math.pi*u)**.8
                y=.34*math.cos(u*math.tau*1.4+k*2.1)*env
                z=.98*math.sin(u*math.tau*1.5+k*2.1)*env
                pts.append((x,y,z))
            tube('Audio-inspired glass ribbon',pts,.14 if k else .22,mat if k%2==0 else clear)
            orb('Rounded end',pts[0],.14 if k else .22,mat if k%2==0 else clear)
            orb('Rounded end',pts[-1],.14 if k else .22,mat if k%2==0 else clear)
        loop('Acoustic contour',1.55,.07,0,solid,math.radians(82),1)

for id in args.projects:
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=args.samples;sc.cycles.use_denoising=False
    sc.cycles.device='CPU';sc.cycles.max_bounces=9;sc.cycles.transmission_bounces=7
    sc.render.resolution_x=args.size;sc.render.resolution_y=args.size;sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
    sc.world=bpy.data.worlds.new('Dark studio');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.13,.16,.17,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.35
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.3
    accent=colors[id];mat=principled('Color-infused optical glass',tuple(.63+.37*x for x in accent),.90,.10,.02)
    clear=principled('Clear liquid glass',(.91,.96,1),.96,.075,.01);solid=principled('Tinted glass rim',accent,.38,.14,.23)
    build(id,mat,clear,solid)
    # Dark cyclorama with a restrained, project-colored pool of light.
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-2.0));floor=bpy.context.object;floor.name='Studio floor';floor.data.materials.append(principled('Obsidian',(0.008,.012,.012),0,.36,.12))
    area('Cool softbox',(-4,-4,6),(0,0,0),(0.76,.88,1),1100,5,2)
    area('Key strip',(3,-2,4),(0,0,0),(1,1,1),1700,1.3,5.5)
    area('Accent rim',(-2,3,3),(0,0,0),accent,2100,3,5)
    area('Fill',(-4,-2,-.4),(0,0,0),accent,420,2,4)
    area('Back pool',(3,4,4),(0,0,-1.8),accent,900,4)
    emitter('White reflection strip',(3,1,2),(0,0,0),(1,1,1),4,(.35,1.4,1))
    emitter('Accent reflection card',(-3,1,1),(0,0,0),accent,3,(.45,1.3,1))
    bpy.ops.object.camera_add(location=(4.5,-8.8,3.65) if id in ('blast','blohshos') else (3.0,-8.8,1.85))
    cam=bpy.context.object;aim(cam,(0,0,0));cam.data.type='ORTHO';cam.data.ortho_scale=4.85;sc.camera=cam
    sc.render.filepath=str((args.output/(id+'-liquid.png')).resolve())
    bpy.ops.render.render(write_still=True)
    print('RENDERED',id,flush=True)
