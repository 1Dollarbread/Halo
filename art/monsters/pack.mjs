// node pack.mjs raw.glb ../../models/monsters.glb.gz : orders the vertices, compresses with meshopt, then gzips
import {NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';import {reorder} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';import zlib from 'zlib';
await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);await d.transform(reorder({encoder:MeshoptEncoder,target:'size'}));d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
const b=await io.writeBinary(d),z=zlib.gzipSync(b,{level:9});fs.writeFileSync(process.argv[3],z);console.log('glb',b.length,'packed',z.length);
