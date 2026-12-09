"""Export selected, non-identifying fields from local research records.

Usage: python3 scripts/import-research-evidence.py /path/to/research
The full source is fingerprinted; exported measurements are copied, not rounded.
"""
import hashlib
import json
import sys
from pathlib import Path

root = Path(sys.argv[1])
output = Path(__file__).resolve().parents[1] / 'public' / 'evidence'
output.mkdir(parents=True, exist_ok=True)


def export(name, source, select):
    raw = (root / source).read_bytes()
    record = json.loads(raw)
    document = {
        'source': {
            'file': source,
            'sha256': hashlib.sha256(raw).hexdigest(),
            'collection': 'FedLearn research record',
            'export_note': 'Selected fields from a local research record. Machine identifiers, addresses and local paths omitted. This is an excerpt, not a new benchmark run. The full research repository is not publicly accessible.',
        },
        **select(record),
    }
    (output / f'{name}.json').write_text(json.dumps(document, indent=2, allow_nan=False) + '\n')


export('executorch-maxpool', 'results/benchmark/executorch_maxpool_backward_fix.json', lambda d: {
    'date': d['meta']['date'],
    'configuration': {k: d['meta'][k] for k in ['executorch_version', 'executorch_commit', 'kernels', 'optimizer', 'steps', 'dtype', 'control']},
    'device': {k: d['device_verification']['device'][k] for k in ['model', 'soc', 'android', 'abi', 'cpu_pinning']},
    'host_results': d['results'],
    'device_results': d['device_verification']['conv_maxpool'],
    'device_controls': d['device_verification']['regression_on_device'],
    'scope': 'One fixed batch, 300 SGD steps, macOS arm64 and one Snapdragon 845 handset. This verifies a kernel correction, not held-out model accuracy. Latency is the complete training-step median, not isolated kernel time.',
})

export('fedavg-flower', 'results/reproducibility/flower_crossval.json', lambda d: {
    'configuration': {k: d['meta'][k] for k in ['python', 'torch', 'numpy', 'flwr', 'seeds', 'limits']},
    'checks': [{k: v for k, v in x.items() if not isinstance(v, (list, dict))} for x in d['levels']],
    'scope': 'FedAvg only. No inference about FedProx, FedAdam, FedYogi or DeComFL equivalence. Recorded checks have not been rerun for this portfolio.',
})

export('simulator-scale', 'results/simulation/scale_m4max.json', lambda d: {
    'configuration': {k: d['meta'][k] for k in ['device', 'model', 'dataset', 'participation', 'rounds', 'seeds', 'alpha', 'samples_per_client', 'batch_size', 'local_epochs', 'learning_rate', 'dropout_rate', 'caveat']},
    'cells': [{k: x['meta'][k] for k in ['seed', 'num_clients', 'clients_per_round', 'num_rounds', 'wall_seconds', 'stopped_early']} for x in d['cells']],
    'scope': 'CPU in-process simulator on Apple M4 Max; 5,000 configured clients with 10% participation. No networked device scale is established.',
})

export('multidevice-fedavg', 'results/benchmark/cluster_multidevice_fedavg_cifar10.json', lambda d: {
    'date': d['meta']['date'],
    'configuration': {
        'strategy': d['meta']['server']['strategy'], 'seed': d['meta']['server']['seed'],
        'tls': d['meta']['server']['tls'], 'client_token_auth': d['meta']['server']['client_token_auth'],
        'model': d['meta']['model'],
        'clients': [{k: x[k] for k in ['partition_id', 'device', 'accelerator', 'torch']} for x in d['meta']['clients']],
    },
    'results': {k: d['results'][k] for k in ['rounds_completed', 'clients_reporting_every_round', 'dropouts', 'accuracy_curve', 'final_accuracy_pct', 'final_loss']},
    'scope': 'Three physical computers on one LAN, one seed, FedAvg, small CNN, IID CIFAR-10 partitions. Plaintext development transport with client token authentication disabled. The phone did not participate. This demonstrates integration; it is not a competitive accuracy or deployment-security result.',
})

export('dp-utility', 'results/dp_epsilon_accuracy.json', lambda d: {
    'configuration': d['meta'],
    'results': d['results'],
    'scope': 'Eight clients, 10 rounds, one seed, 26,112 adapter/head coordinates, tiny Qwen2 trained from scratch on SST-2. This negative result is specific to this configuration; it does not establish that differential privacy fails in general.',
})

print(f'Exported five evidence excerpts to {output}')
