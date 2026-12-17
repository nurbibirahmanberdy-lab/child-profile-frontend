"""Builds results/comparison.json and the figures used in the report from the raw measurement files."""
import json, os, sys
R = os.path.join(os.path.dirname(__file__), 'results')
TAGS = ['baseline', 'opt-1-memoization', 'opt-2-virtualization', 'opt-3-lazy-loading', 'opt-3b-lazy-refined']
H = {t: json.load(open(f'{R}/{t}.json')) for t in TAGS}
def m(t, k): return H[t]['summary'][k]['median']
def lh(t, suffix): return json.load(open(f'{R}/lighthouse-{t}{suffix}-summary.json'))['summary']
out = {'harness': {t: {k: v['median'] for k, v in H[t]['summary'].items()} for t in TAGS},
       'harness_range': {t: {k: [v['min'], v['max']] for k, v in H[t]['summary'].items()} for t in TAGS},
       'lighthouse_records_devtools': {t: lh(t, '-devtools') for t in TAGS},
       'lighthouse_records_simulated': {t: lh(t, '') for t in TAGS},
       'lighthouse_login_devtools': {t: lh(t, '-login-devtools') for t in ['baseline', 'opt-3b-lazy-refined']},
       'lighthouse_login_simulated': {t: lh(t, '-login') for t in ['baseline', 'opt-3b-lazy-refined']}}
json.dump(out, open(f'{R}/comparison.json', 'w'), indent=1)
print('ok')
