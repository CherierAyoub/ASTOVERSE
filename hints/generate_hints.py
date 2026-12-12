"""Generate participant-facing visual aids from the authoritative ASTRODETECTIVE exhibits.
Run from the project root: python hints/generate_hints.py
"""
import csv, inspect, json, os, time
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
BG, FG, GRID = "#1e1f22", "#c8ccd2", "#3a3d42"
ICE, BRASS, EMBER, TEAL = "#a9c2d3", "#c4b289", "#f08a3c", "#4ec9b0"
plt.rcParams.update({"figure.facecolor": BG, "axes.facecolor": BG, "savefig.facecolor": BG,
    "axes.edgecolor": GRID, "axes.labelcolor": FG, "text.color": FG, "xtick.color": FG,
    "ytick.color": FG, "grid.color": GRID, "grid.linewidth": .6, "font.size": 8.5,
    "axes.titlesize": 12, "svg.fonttype": "none", "axes.spines.top": False,
    "axes.spines.right": False})


def save(fig, filename, tight=True):
    if tight:
        fig.tight_layout()
    fig.savefig(os.path.join(OUT, filename), format="svg", dpi=130, bbox_inches="tight", pad_inches=.12)
    plt.close(fig)
    return "hints/out/" + filename


def catalogue(_):
    # Values shown in the Phase 01 participant catalogue exhibit. Three rows are labelled fictional distractors.
    names = ["OBS-C1\nKIC 8311864", "OBS-C2\nSIM M4V", "OBS-C3\nSIM G8III", "OBS-C4\nSIM F2V"]
    teff = np.array([5757, 3450, 4820, 6890], float)
    logg = np.array([4.32, 4.88, 2.45, 4.18], float)
    radius = np.array([1.11, .28, 10.4, 1.52], float)
    colors = [TEAL, "#79808b", "#79808b", "#79808b"]
    fig, ax = plt.subplots(figsize=(6.2, 3.8))
    for i in range(4):
        ax.scatter(teff[i], logg[i], s=70 + min(radius[i], 10)*14, color=colors[i], edgecolor="#f8fafc", linewidth=1.0, zorder=3)
        # With an inverted temperature axis C4 sits at the left edge and C2 at
        # the right edge; direct both labels back into the plotting area.
        offsets=[(7,8),(-8,-26),(7,8),(8,8)]
        ax.annotate(names[i], (teff[i], logg[i]), xytext=offsets[i], textcoords="offset points", fontsize=8, color=FG)
    ax.set(xlabel="Effective temperature, Teff (K)", ylabel="Surface gravity, log g", title="Phase 01 · Catalogue exhibit")
    ax.invert_xaxis(); ax.grid(True, alpha=.45)
    ax.text(.02, .02, "Marker size indicates listed stellar radius · C2–C4 are fictional distractors", transform=ax.transAxes, fontsize=7.5, color=FG)
    return {"type":"image", "src":save(fig,"p1_catalogue.svg"), "alt":"Participant catalogue values plotted by temperature and surface gravity", "caption":"Compare the four supplied candidate records. Marker size reflects the exhibit’s radius values."}


def light_curve(_):
    filename = os.path.join(ROOT, "files", "ASTRODETECTIVE_Participant_Data_Q03_Q07_Q11_Q15.csv")
    timev, flux, quality, quarter = [], [], [], []
    row_count = 0
    missing = {"time": 0, "sap_flux": 0, "pdcsap_flux": 0}
    with open(filename, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            row_count += 1
            for key in missing:
                raw = row.get(key)
                if raw is None or not raw.strip() or raw.strip().lower() == "nan": missing[key] += 1
            try: t = float(row["time"]); y = float(row["pdcsap_flux"]); q = int(float(row.get("sap_quality") or 0)); sec = int(row["quarter"])
            except (ValueError, TypeError, KeyError): continue
            if np.isfinite(t) and np.isfinite(y): timev.append(t); flux.append(y); quality.append(q); quarter.append(sec)
    timev, flux, quality, quarter = map(np.asarray, (timev, flux, quality, quarter))
    fig, ax = plt.subplots(figsize=(7.2, 4.2))
    flagged = quality != 0
    ax.scatter(timev[flagged], flux[flagged], s=16, marker="x", color=EMBER, alpha=1.0, linewidths=1.35, label="Flagged · SAP_QUALITY ≠ 0", rasterized=True, zorder=3)
    windows = [(314.970,"Q3"),(699.817556,"Q7"),(1084.665112,"Q11"),(1469.512668,"Q15")]
    for x, label in windows:
        ax.axvline(x, color=TEAL, alpha=.82, lw=1.2, zorder=2)
        ax.text(x, .98, label, transform=ax.get_xaxis_transform(), ha="center", va="top", color=TEAL, fontsize=8, fontweight="bold")
    ax.set(xlabel="Time (BKJD, days)", ylabel="PDCSAP_FLUX (e⁻/s)", title=f"Phase 02 · Flagged measurements only · {int(flagged.sum()):,} points")
    ax.grid(True, alpha=.4)
    ax.legend(loc="upper center", bbox_to_anchor=(.5,-.22), ncol=2, fontsize=8, framealpha=.95, facecolor=BG, edgecolor=GRID)
    fig.subplots_adjust(left=.14,right=.98,top=.88,bottom=.23)
    summary=[["Total participant CSV rows",f"{row_count:,}"],["Missing time",f"{missing['time']:,}"],["Missing SAP_FLUX",f"{missing['sap_flux']:,}"],["Missing PDCSAP_FLUX",f"{missing['pdcsap_flux']:,}"]]
    return {"type":"image", "src":save(fig,"p2_flagged_measurements.svg",tight=False), "alt":"Flagged PDCSAP measurements from the participant CSV, with four event markers", "caption":"Only nonzero SAP_QUALITY measurements are plotted so flagged points are easy to inspect. Teal lines mark the four supplied event midpoints; a quality flag is not itself evidence of a transit.", "summary":summary}


def ephemeris(_):
    # Timestamped fragments supplied in EV-03-EPH.
    n = np.array([0,1,2,3], dtype=float)
    t = np.array([314.970000,699.817556,1084.665112,1469.512668])
    coeff = np.polyfit(n, t, 1); fit = np.polyval(coeff, n); residual = (t-fit)*24
    fig, (ax, rx) = plt.subplots(2, 1, figsize=(6.8, 4.4), gridspec_kw={"height_ratios":[3,1]})
    ax.scatter(n, t, color=TEAL, s=55, edgecolor="#f8fafc", linewidth=.8, label="Timestamped event fragments", zorder=3)
    ax.plot(n, fit, color=BRASS, lw=1.8, label=f"Linear fit · {coeff[0]:.6f} d per event")
    for i, (xx, yy) in enumerate(zip(n,t)): ax.annotate(f"Q{[3,7,11,15][i]}",(xx,yy),xytext=(0,8 if i%2==0 else -15),textcoords="offset points",ha="center",fontsize=8,color=FG)
    ax.set(ylabel="Midpoint (BKJD, days)", title="Phase 03 · Supplied transit-event fragments"); ax.grid(True,alpha=.35); ax.legend(fontsize=6.5,loc="upper left")
    rx.axhline(0,color=FG,lw=1.0,zorder=1); rx.scatter(n,residual,color=EMBER,s=30,edgecolor="#f8fafc",linewidth=.6,zorder=2); rx.set(xlabel="Event index (chronological order)",ylabel="O−C (h)"); rx.set_xticks(n,["0","1","2","3"]); rx.set_ylim(-.1,.1); rx.set_yticks([-.1,0,.1],labels=["−0.1","0","+0.1"]); rx.grid(True,alpha=.3)
    rx.text(.99,.88,"Residuals are ~0 at the supplied timestamp precision",transform=rx.transAxes,ha="right",va="top",fontsize=6.8,color=FG)
    return {"type":"image","src":save(fig,"p3_ephemeris.svg"),"alt":"Four supplied event timestamps plotted against chronological event index with a linear fit and residuals","caption":"A straight-line fit to the four supplied midpoints illustrates how to estimate a period and inspect observed-minus-calculated residuals. It does not validate the astrophysical cause."}


def pixel_stamps(_):
    filename = os.path.join(ROOT,"backend","data","participant","tpf_stamps.json")
    with open(filename,encoding="utf-8-sig") as f: stamps=json.load(f)
    quarters=["Q3","Q7","Q11","Q15"]
    fig, axes=plt.subplots(2,2,figsize=(6.8,4.8)); axes=axes.ravel()
    for ax,q in zip(axes,quarters):
        item=stamps[q]; arr=np.asarray(item["median_flux_stamp"],float); mask=np.asarray(item["optimal_aperture_mask"],bool)
        im=ax.imshow(arr,cmap="magma",origin="lower")
        padded=np.pad(mask.astype(float),1)
        ax.contour(np.arange(-1,mask.shape[1]+1),np.arange(-1,mask.shape[0]+1),padded,levels=[.5],colors=["#f59e0b"],linewidths=1.8,zorder=3)
        ax.set_title(f"{q} · {int(mask.sum())} aperture pixels",fontsize=9.5,pad=6); ax.set_xticks([]); ax.set_yticks([]); ax.set_aspect("equal")
    fig.suptitle("Phase 04 · Participant-safe median TPF stamps",color=FG,fontsize=10)
    cbar=fig.colorbar(im,ax=axes.tolist(),fraction=.04,pad=.03,label="Median pixel flux"); cbar.ax.tick_params(labelsize=8); cbar.set_label("Median pixel flux",fontsize=9)
    fig.subplots_adjust(left=.08,right=.88,top=.86,bottom=.07,wspace=.25,hspace=.36)
    preview=save(fig,"p4_tpf_stamps.svg",tight=False)
    return {"type":"tpf","stamps":stamps,"src":preview,"alt":"Four real Kepler target-pixel median stamps with supplied optimal aperture pixels outlined","caption":"These are the supplied median pixel stamps. Amber outlines mark the optimal aperture. Pixel stamps help inspect source location and aperture geometry; they do not independently prove the signal source."}


def synthesis(_):
    fig, ax=plt.subplots(figsize=(7.2,5.3)); ax.set_xlim(0,10); ax.set_ylim(0,10); ax.axis("off")
    colors=[ICE,TEAL,BRASS,EMBER,"#b49ad6"]
    steps=[
        ("P01 · IDENTIFY THE TARGET","Mission header + stellar catalogue","EV-01-HDR  ·  EV-01-CAT"),
        ("P02 · INSPECT THE LIGHT CURVE","Measured flux + spacecraft quality flags","EV-02-LC  ·  EV-02-DICT"),
        ("P03 · ESTIMATE EVENT TIMING","Four observed midpoints → ephemeris","EV-03-EPH  ·  EV-03-XREF"),
        ("P04 · CHECK VALIDATION","DR25 metrics + pixel stamps + literature","EV-04-DR25  ·  EV-04-TPF  ·  EV-04-MULLALLY"),
        ("P05 · WRITE A DEFENSIBLE VERDICT","Cite evidence, provenance, and limitations","EV-05-SYNTH"),
    ]
    ys=[8.25,6.55,4.85,3.15,1.45]
    for i,(title,desc,keys) in enumerate(steps):
        y=ys[i]
        card=FancyBboxPatch((.65,y-.58),8.7,1.16,boxstyle="round,pad=0.08,rounding_size=0.12",facecolor="#282b30",edgecolor=colors[i],linewidth=1.3,zorder=1)
        ax.add_patch(card)
        ax.scatter([1.18],[y],s=430,color=colors[i],edgecolor="#f8fafc",linewidth=1.1,zorder=3)
        ax.text(1.18,y,f"{i+1:02d}",ha="center",va="center",fontsize=10,fontweight="bold",color="#111",zorder=4)
        ax.text(1.85,y+.25,title,ha="left",va="center",fontsize=9.5,fontweight="bold",color=colors[i])
        ax.text(1.85,y-.04,desc,ha="left",va="center",fontsize=8.5,color=FG)
        ax.text(1.85,y-.34,keys,ha="left",va="center",fontsize=7.5,color="#e7d7ad",family="monospace")
        if i<4:
            ax.annotate("",xy=(1.18,ys[i+1]+.62),xytext=(1.18,y-.62),arrowprops={"arrowstyle":"-|>","color":"#9aa4ad","lw":1.1},zorder=2)
    ax.text(5,9.55,"PHASE 05 · HOW THE EVIDENCE CONNECTS",ha="center",fontsize=11,fontweight="bold",color=FG)
    ax.text(5,9.15,"Follow the case from measured data to a qualified conclusion.",ha="center",fontsize=8.5,color="#9aa4ad")
    ax.text(5,.35,"Evidence IDs identify the source records. Keep measurements separate from interpretation.",ha="center",fontsize=8,color=BRASS)
    return {"type":"image","src":save(fig,"p5_evidence_chain.svg"),"alt":"Five-stage map of the supplied challenge evidence from target identification through final verdict","caption":"Use this as a checklist for connecting the actual exhibits across phases. It does not assign a verdict or confidence score."}

SOURCE_FUNCS={"1":catalogue,"2":light_curve,"3":ephemeris,"4":pixel_stamps,"5":synthesis}

CELLS={
"1":[("p1_catalogue.py","Catalogue comparison","Supplied Phase 01 candidate values.",catalogue(""))],
"2":[("p2_light_curve.py","Participant light curve","Actual participant CSV · PDCSAP_FLUX and SAP_QUALITY.",light_curve(""))],
"3":[("p3_ephemeris.py","Event timing","Supplied EV-03-EPH fragment timestamps.",ephemeris(""))],
"4":[("p4_tpf_stamps.py","Target pixel stamps","Supplied participant-safe median stamps and aperture masks.",pixel_stamps(""))],
"5":[("p5_evidence_chain.py","Cross-phase evidence map","Evidence categories from the published phase briefs.",synthesis(""))],
}

def main():
    hints={}
    for pid,cells in CELLS.items():
        hints[pid]=[]
        for file,title,note,out in cells:
            hints[pid].append({"file":file,"title":title,"note":note,"code":inspect.getsource(SOURCE_FUNCS[pid]),"ran":None,"out":out})
    with open(os.path.join(HERE,"hints.js"),"w",encoding="utf-8") as f:
        f.write("/* Generated by hints/generate_hints.py from authoritative challenge exhibits. */\nwindow.HINTS = "+json.dumps(hints,ensure_ascii=False,indent=1)+";\n")
    print("Generated five participant aids from supplied challenge exhibits.")

if __name__=="__main__": main()


