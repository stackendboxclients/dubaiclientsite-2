import { BufferAttribute, BufferGeometry, EdgesGeometry } from 'three';

// Generate the exact same hologram outlines off the scrolling/render thread.
self.onmessage = ({ data }) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(data.positions, 3));
  if (data.indices) geometry.setIndex(new BufferAttribute(data.indices, 1));
  try {
    const edges = new EdgesGeometry(geometry, 44);
    const positions = edges.attributes.position.array;
    self.postMessage({ id: data.id, positions }, [positions.buffer]);
    edges.dispose();
  } catch (error) {
    self.postMessage({ id: data.id, error: error.message });
  } finally { geometry.dispose(); }
};
