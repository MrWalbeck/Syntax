import { useEffect, useRef, useState } from 'react';
import { GitBranch } from 'lucide-react';
import { Button, Dialog, Header } from '../components/ui';
import { addChild, branchSize, canAddChild, layout, MAX_LABEL, MAX_TITLE, parentsOf, removeBranch, STARTER_PARENTS } from '../lib/blank-tree';
import { useStudySession } from '../lib/use-study-session';
import { useData } from '../store/data';

// A heading plus empty circles: the student writes every label and decides the
// shape. The app never fills in an answer here.
export default function BlankTreeScreen() {
  const tree = useData(s => s.data.blankTree);
  const change = useData(s => s.change);
  const [draft, setDraft] = useState<string | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [label, setLabel] = useState('');
  const [confirming, setConfirming] = useState<'remove' | 'replace' | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const canvas = useRef<HTMLDivElement>(null);
  // A tree that exists means he is building one: that is study time.
  useStudySession(!!tree);
  const title = draft ?? tree?.title ?? '';
  const parents = tree ? parentsOf(tree) : STARTER_PARENTS;
  const { width, height, nodes } = layout(parents);
  const size = editing === null ? 0 : branchSize(parents, editing);

  useEffect(() => {
    if (focus === null) return;
    canvas.current?.querySelector<HTMLElement>(`[data-tree-index="${focus}"]`)?.focus();
    setFocus(null);
  }, [focus]);

  const create = () => {
    change(d => ({ ...d, blankTree: { title: title.trim(), labels: STARTER_PARENTS.map(() => '') } }));
    setDraft(null);
    setConfirming(null);
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    if (tree && (tree.parents || tree.labels.some(Boolean))) setConfirming('replace');
    else create();
  };
  const updateHeading = () => {
    change(d => (d.blankTree ? { ...d, blankTree: { ...d.blankTree, title: title.trim() } } : d));
    setDraft(null);
  };
  const closeEditing = () => { setEditing(null); setConfirming(null); };
  const openCircle = (index: number) => { if (!tree) return; setLabel(tree.labels[index]); setEditing(index); };
  const saveLabel = (value: string) => {
    change(d => (d.blankTree ? { ...d, blankTree: { ...d.blankTree, labels: d.blankTree.labels.map((old, at) => (at === editing ? value.trim() : old)) } } : d));
    closeEditing();
  };
  const saveAndAddChild = () => {
    if (!tree || editing === null || !canAddChild(tree, editing)) return;
    change(d => (d.blankTree ? { ...d, blankTree: addChild(d.blankTree, editing, label.trim()) } : d));
    setFocus(tree.labels.length);
    closeEditing();
  };
  const dropBranch = () => {
    if (!tree || editing === null || editing === 0) return;
    change(d => (d.blankTree ? { ...d, blankTree: removeBranch(d.blankTree, editing) } : d));
    setFocus(parents[editing]);
    closeEditing();
  };

  return (
    <div className="page blank-tree-page">
      <Header title="Blank Tree" />
      <form className="card blank-tree-form" onSubmit={submit}>
        <label className="label-block">Heading
          <input className="input" maxLength={MAX_TITLE} placeholder="Enter your own heading" value={title} onChange={e => setDraft(e.target.value)} required />
        </label>
        <div className="blank-tree-actions">
          {tree && <Button type="button" kind="secondary" onClick={updateHeading} disabled={!title.trim() || title.trim() === tree.title}>Update heading</Button>}
          <Button type="submit" kind={tree ? 'secondary' : 'primary'} disabled={!title.trim()}>
            <GitBranch size={17} />{tree ? 'Start new tree' : 'Create blank tree'}
          </Button>
        </div>
      </form>
      {tree ? (
        <section className="card blank-tree-sheet" aria-labelledby="blank-tree-title">
          <h2 id="blank-tree-title">{tree.title}</h2>
          <p className="caption">Choose a circle to write a label or add or remove a branch.</p>
          <div className="blank-tree-scroll" tabIndex={0} role="region" aria-label="Tree canvas">
            <div ref={canvas} className="blank-tree-canvas" style={{ minWidth: width, height }} role="group" aria-label="Editable tree">
              <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
                {nodes.map(({ x, y }, at) => at > 0 && <line key={at} x1={nodes[parents[at]].x} y1={nodes[parents[at]].y} x2={x} y2={y} />)}
              </svg>
              {nodes.map(({ x, y }, at) => (
                <button key={at} type="button" data-tree-index={at} className="blank-tree-circle" style={{ left: `${(x / width) * 100}%`, top: y }} aria-label={tree.labels[at] ? `Circle ${at + 1}: ${tree.labels[at]}` : `Circle ${at + 1}, empty`} onClick={() => openCircle(at)}>
                  <span>{tree.labels[at]}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <p className="caption blank-tree-intro">Start with seven empty circles. Add or remove branches to make your own tree. Syntax does not add labels or answers.</p>
      )}
      {tree && editing !== null && confirming !== 'remove' && (
        <Dialog title="Edit circle" close={closeEditing}>
          <form onSubmit={e => { e.preventDefault(); saveLabel(label); }}>
            <label className="label-block">Circle {editing + 1}
              <input autoFocus className="input" value={label} maxLength={MAX_LABEL} onChange={e => setLabel(e.target.value)} />
            </label>
            <div className="blank-tree-actions mt-3">
              <Button type="submit">Save label</Button>
              {tree.labels[editing] && <Button type="button" kind="secondary" onClick={() => saveLabel('')}>Clear label</Button>}
            </div>
            <div className="blank-tree-actions mt-3">
              <Button type="button" kind="secondary" disabled={!canAddChild(tree, editing)} onClick={saveAndAddChild}>{label.trim() === tree.labels[editing] ? 'Add child circle' : 'Save and add child'}</Button>
              {editing > 0 && <Button type="button" kind="ghost" onClick={() => setConfirming('remove')}>Remove branch</Button>}
            </div>
            {!canAddChild(tree, editing) && <p className="caption mt-3">This tree has reached its size or depth limit for this branch.</p>}
          </form>
        </Dialog>
      )}
      {confirming === 'remove' && (
        <Dialog title="Remove this branch?" close={() => setConfirming(null)}>
          <p>{size === 1 ? 'This removes the selected circle and its label.' : `This removes ${size} circles in this branch and their labels.`}</p>
          <div className="blank-tree-actions mt-3">
            <Button kind="secondary" onClick={() => setConfirming(null)}>Keep branch</Button>
            <Button onClick={dropBranch}>Remove branch</Button>
          </div>
        </Dialog>
      )}
      {confirming === 'replace' && (
        <Dialog title="Start a new tree?" close={() => setConfirming(null)}>
          <p>This replaces the current tree and its labels with the seven empty starter circles.</p>
          <div className="blank-tree-actions mt-3">
            <Button kind="secondary" onClick={() => setConfirming(null)}>Keep this tree</Button>
            <Button onClick={create}>Start new tree</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

