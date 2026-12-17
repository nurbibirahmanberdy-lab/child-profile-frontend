"""Figures for the report, drawn from perf/results/comparison.json."""
import json, os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

HERE = os.path.dirname(__file__)
D = json.load(open(f'{HERE}/results/comparison.json'))
OUT = os.path.join(HERE, '..', 'docs', 'figures')
TAGS = ['baseline', 'opt-1-memoization', 'opt-2-virtualization', 'opt-3-lazy-loading', 'opt-3b-lazy-refined']
LAB = ['Baseline', '1 Memo-\nisation', '2 Virtual-\nisation', '3 Lazy\nloading', '3b Lazy\n(refined)']
COL = ['#8c8c8c', '#4c78a8', '#2f9e8f', '#e08a1e', '#c4511f']
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 9, 'axes.spines.top': False, 'axes.spines.right': False})
H = D['harness']

def panel(ax, key, title, unit, fmt='{:.0f}', log=False):
    vals = [H[t][key] for t in TAGS]
    bars = ax.bar(range(5), vals, color=COL, width=0.68)
    ax.set_xticks(range(5)); ax.set_xticklabels(LAB, fontsize=7.5)
    ax.set_title(title, fontsize=9.5, loc='left', fontweight='bold')
    ax.set_ylabel(unit)
    if log: ax.set_yscale('log')
    for b, v in zip(bars, vals):
        ax.annotate(fmt.format(v), (b.get_x() + b.get_width() / 2, v), ha='center', va='bottom', fontsize=8, xytext=(0, 2), textcoords='offset points')
    ax.margins(y=0.15)

fig, axs = plt.subplots(2, 3, figsize=(10.5, 6.2))
panel(axs[0, 0], 'navigate.toChartMs', 'Open the registry (rows and chart)', 'ms')
panel(axs[0, 1], 'typing.worstEventMs', 'Worst keystroke latency while typing', 'ms')
panel(axs[0, 2], 'sort.settleMs', 'Sort by a column (click to new order)', 'ms')
panel(axs[1, 0], 'memory.domNodes', 'DOM nodes on the registry page', 'nodes (log)', log=True)
panel(axs[1, 1], 'memory.heapMB', 'JS heap after garbage collection', 'MB', '{:.1f}')
panel(axs[1, 2], 'select.medianMs', 'Tick a checkbox (click latency)', 'ms')
fig.suptitle('Effect of each optimisation step (median of 7 runs, 4x CPU slowdown, 4 Mbit/s network)', fontsize=10.5, x=0.01, ha='left')
fig.tight_layout(rect=(0, 0, 1, 0.96))
fig.savefig(f'{OUT}/fig1_stages.png', dpi=200); plt.close(fig)

# Bundle / transfer
fig, ax = plt.subplots(figsize=(7.2, 2.9))
rows = [('Baseline', H['baseline']['login.jsKB'], 0), ('Final (3b)', H['opt-3b-lazy-refined']['login.jsKB'], H['opt-3b-lazy-refined']['deepLink.jsKB'] - H['opt-3b-lazy-refined']['login.jsKB'])]
for i, (n, a, b) in enumerate(rows):
    ax.barh(i, a, color='#4c78a8', height=0.5, label='Loaded for the first page (login)' if i == 0 else None)
    ax.barh(i, b, left=a, color='#e08a1e', height=0.5, label='Loaded only when the registry is opened' if i == 0 else None)
    ax.text(a + b + 4, i, f'{a + b:.0f} kB total  ({a:.0f} initial)', va='center', fontsize=8.5)
ax.set_yticks([0, 1]); ax.set_yticklabels([r[0] for r in rows]); ax.invert_yaxis()
ax.set_xlim(0, 400); ax.set_xlabel('JavaScript transferred, gzip (kB)')
ax.legend(frameon=False, fontsize=8, loc='upper center', bbox_to_anchor=(0.5, -0.32), ncol=2)
ax.set_title('JavaScript needed to open the first page', fontsize=9.5, loc='left', fontweight='bold')
fig.tight_layout(); fig.savefig(f'{OUT}/fig2_bundle.png', dpi=200); plt.close(fig)

# Lighthouse
fig, axs = plt.subplots(1, 2, figsize=(9.5, 3.2))
for ax, (key, title, unit) in zip(axs, [('score', 'Lighthouse performance score (0-100)', 'score'), ('tbt', 'Total blocking time', 'ms')]):
    w = 0.38
    for off, (src, lab, c) in enumerate([('lighthouse_records_simulated', 'simulated throttling', '#9ecae1'), ('lighthouse_records_devtools', 'applied throttling', '#2171b5')]):
        vals = [D[src][t][key] for t in TAGS]
        xs = [i + (off - 0.5) * w for i in range(5)]
        bars = ax.bar(xs, vals, width=w, color=c, label=lab)
        for x, v in zip(xs, vals): ax.annotate(f'{v:.0f}', (x, v), ha='center', va='bottom', fontsize=7, xytext=(0, 1), textcoords='offset points')
    ax.set_xticks(range(5)); ax.set_xticklabels(LAB, fontsize=7.5); ax.set_title(title, fontsize=9.5, loc='left', fontweight='bold'); ax.set_ylabel(unit); ax.margins(y=0.15)
axs[0].legend(frameon=False, fontsize=8, loc='upper left')
fig.tight_layout(); fig.savefig(f'{OUT}/fig3_lighthouse.png', dpi=200); plt.close(fig)
print('figures ok')
