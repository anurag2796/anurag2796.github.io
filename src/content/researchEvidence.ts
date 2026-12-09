import cluster from '../../public/evidence/multidevice-fedavg.json';
import kernel from '../../public/evidence/executorch-maxpool.json';
import flower from '../../public/evidence/fedavg-flower.json';
import simulator from '../../public/evidence/simulator-scale.json';
import privacy from '../../public/evidence/dp-utility.json';

export const researchEvidence = { cluster, kernel, flower, simulator, privacy };
export const evidenceUrls = {
  cluster: '/evidence/multidevice-fedavg.json',
  kernel: '/evidence/executorch-maxpool.json',
  flower: '/evidence/fedavg-flower.json',
  simulator: '/evidence/simulator-scale.json',
  privacy: '/evidence/dp-utility.json',
};
