import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * Expansão geográfica da área CIGS.
 * Mantém o núcleo existente e acrescenta floresta de escala regional e um rio navegável
 * para a próxima fase de mecânicas. Vegetação usa instancing para reduzir draw calls.
 */
export function createCigsWorldExpansion(scene, heightAt) {
  const group = new THREE.Group();
  group.name = 'CIGS — expansão amazônica';
  scene.add(group);
  const obstacles = [];
  const randState = { value: 428119 };
  const random = () => {
    randState.value = (randState.value * 1664525 + 1013904223) >>> 0;
    return randState.value / 4294967296;
  };
  const dummy = new THREE.Object3D();

  // Floresta periférica: árvores em manchas, preservando corredores de passagem.
  const trunkGeo = new THREE.CylinderGeometry(.24, .52, 1, 7);
  const crownGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x493727, roughness: 1 });
  const crownMats = [0x173d2b, 0x205334, 0x2b6339, 0x315b35, 0x3c6840]
    .map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  const count = 1150;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const crowns = crownMats.map(mat => new THREE.InstancedMesh(crownGeo, mat, count));
  let used = 0;
  for (let i = 0; i < count; i++) {
    const x = (random() - .5) * 660;
    const z = (random() - .5) * 660;
    // Núcleo construído e clareira de chegada permanecem livres.
    const inTown = x > -5 && x < 82 && z > -88 && z < 12;
    const inOldBase = x > -108 && x < 18 && z > -80 && z < 10;
    const inCampus = x > -86 && x < -29 && z > 45 && z < 90;\n    const inDormitoryDistrict = x > -145 && x < -48 && z > 90 && z < 145;
    const inRiverCorridor = Math.abs(x - riverX(z)) < 15;
    if (inTown || inOldBase || inCampus || inDormitoryDistrict || inRiverCorridor) continue;
    // Árvores periféricas mais densas e com tamanhos variados.
    const y = heightAt(x, z);
    const h = 8 + random() * 16;
    const r = 2.8 + random() * 4.4;
    dummy.position.set(x, y + h / 2, z);
    dummy.rotation.set(0, random() * Math.PI * 2, 0);
    dummy.scale.set(.7 + random() * .65, h, .7 + random() * .65);
    dummy.updateMatrix();
    trunks.setMatrixAt(used, dummy.matrix);
    const crownMat = Math.floor(random() * crowns.length);
    dummy.position.set(x + (random() - .5) * 2, y + h * .82, z + (random() - .5) * 2);
    dummy.scale.set(r * 1.15, r * .78, r);
    dummy.rotation.set(0, random() * Math.PI * 2, 0);
    dummy.updateMatrix();
    crowns[crownMat].setMatrixAt(used, dummy.matrix);
    obstacles.push({ x, z, halfW: .7, halfD: .7 });
    used++;
  }
  trunks.count = used;
  trunks.castShadow = true;
  trunks.receiveShadow = true;
  group.add(trunks);
  for (const mesh of crowns) {
    mesh.count = used;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Rio amplo com curvas suaves, margens elevadas e superfície animada.
  function riverX(z) { return 150 + Math.sin(z * .012) * 24 + Math.sin(z * .027) * 8; }
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x397f83, roughness: .22, metalness: .08,
    transparent: true, opacity: .9
  });
  const waterGeo = new THREE.BufferGeometry();
  const segments = 180;
  const vertices = [];
  const indices = [];
  for (let i = 0; i <= segments; i++) {
    const z = -320 + (640 * i / segments);
    const x = riverX(z);
    vertices.push(x - 8, heightAt(x - 8, z) - .15, z, x + 8, heightAt(x + 8, z) - .15, z);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  waterGeo.setIndex(indices);
  waterGeo.computeVertexNormals();
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.name = 'Rio amazônico';
  water.receiveShadow = true;
  group.add(water);

  const bankMat = new THREE.MeshStandardMaterial({ color: 0x5c6140, roughness: 1 });
  const bankGeo = new THREE.BoxGeometry(3.8, .8, 3.7);
  const banks = new THREE.InstancedMesh(bankGeo, bankMat, (segments + 1) * 2);
  let bankIndex = 0;
  for (let i = 0; i <= segments; i += 2) {
    const z = -320 + (640 * i / segments);
    const x = riverX(z);
    for (const side of [-1, 1]) {
      dummy.position.set(x + side * 10.1, heightAt(x + side * 10.1, z) + .12, z);
      dummy.rotation.set(0, Math.sin(z * .012) * .2, 0);
      dummy.scale.set(.8 + random() * .7, .7 + random() * .8, 1.1);
      dummy.updateMatrix();
      banks.setMatrixAt(bankIndex++, dummy.matrix);
    }
  }
  banks.count = bankIndex;
  banks.castShadow = true;
  banks.receiveShadow = true;
  group.add(banks);

  // Píer inicial como marco de referência visual; interação e barcos entram na próxima fase.
  const pier = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x6c4b30, roughness: .95 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7, .32, 13), wood);
  const px = riverX(42) - 22;
  deck.position.set(0, heightAt(px, 42) + .35, 0);
  pier.add(deck);
  for (let x = -2.7; x <= 2.7; x += 5.4) {
    for (let z = -5.2; z <= 5.2; z += 5.2) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, 2.5, 7), wood);
      post.position.set(x, -.9, z);
      pier.add(post);
    }
  }
  pier.position.set(px, 0, 42);
  group.add(pier);

  return {
    obstacles,
    update(time) {
      const p = waterGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        p.setY(i, heightAt(x, z) - .15 + Math.sin(z * .11 + time * 1.2 + x * .07) * .12);
      }
      p.needsUpdate = true;
      waterGeo.computeVertexNormals();
    }
  };
}
