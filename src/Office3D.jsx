import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, Text, Environment } from '@react-three/drei';
import { agents } from './agents';

function DeskBot({agent, index, onSelect, selected}) {
 const x = (index % 5 - 2) * 2.25;
 const z = Math.floor(index / 5) * 3 - 1.5;
 return <group position={[x,0,z]} onClick={(e)=>{e.stopPropagation();onSelect(agent);}}>
   <mesh position={[0,.55,0]} castShadow><boxGeometry args={[1.45,.12,.85]}/><meshStandardMaterial color="#132b42" metalness={.7} roughness={.3}/></mesh>
   <mesh position={[0,1.12,-.22]}><boxGeometry args={[.78,.5,.08]}/><meshStandardMaterial color="#07111f" emissive={agent.color} emissiveIntensity={.6}/></mesh>
   <Float speed={1.2} floatIntensity={.12}><mesh position={[0,1.75,.03]} castShadow><sphereGeometry args={[.34,24,24]}/><meshStandardMaterial color={agent.color} metalness={.55} roughness={.22} emissive={agent.color} emissiveIntensity={selected?.id===agent.id?.35:.12}/></mesh></Float>
   <mesh position={[0,1.34,.02]}><boxGeometry args={[.55,.12,.35]}/><meshStandardMaterial color="#d9f7ff" metalness={.5}/></mesh>
   <Text position={[0,2.25,0]} fontSize={.17} color={selected?.id===agent.id?'#ffffff':'#9fb8cc'} anchorX="center">{agent.name.replace(' Agent','')}</Text>
   <mesh position={[0,.08,0]}><boxGeometry args={[1.9,.12,1.35]}/><meshStandardMaterial color={selected?.id===agent.id?'#164e63':'#0b1d2d'} emissive={selected?.id===agent.id?'#0891b2':'#061321'} emissiveIntensity={.45}/></mesh>
 </group>;
}
function Room() {
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.08,0]} receiveShadow><planeGeometry args={[15,9]}/><meshStandardMaterial color="#091827" metalness={.25} roughness={.65}/></mesh>
  {[-7.4,7.4].map(x=><mesh key={x} position={[x,2,0]}><boxGeometry args={[.12,4.1,9]}/><meshStandardMaterial color="#164e63" transparent opacity={.35} metalness={.7}/></mesh>)}
  <mesh position={[0,4.1,0]}><boxGeometry args={[15,.12,9]}/><meshStandardMaterial color="#123047" transparent opacity={.35}/></mesh>
  <gridHelper args={[15,30,'#164e63','#102a40']} position={[0,.01,0]}/>
  <Text position={[0,3.45,-4.15]} fontSize={.42} color="#67e8f9" anchorX="center">NOVA // COMMAND FLOOR</Text>
 </group>;
}
export default function Office3D({onSelect,selected}) {
 return <div className="scene"><Canvas shadows camera={{position:[10,9,12],fov:42}}><color attach="background" args={['#07111f']}/><ambientLight intensity={1.1}/><directionalLight position={[5,9,5]} intensity={2} castShadow/><pointLight position={[-5,4,-3]} color="#0ea5e9" intensity={35}/><Room/>{agents.map((a,i)=><DeskBot key={a.id} agent={a} index={i} onSelect={onSelect} selected={selected}/>) }<OrbitControls enablePan enableZoom minDistance={7} maxDistance={24} maxPolarAngle={Math.PI/2.05}/><Environment preset="city"/></Canvas><div className="scene-hint">Kéo để xoay · Cuộn để phóng to · Chạm nhân viên để xem hồ sơ</div></div>;
}