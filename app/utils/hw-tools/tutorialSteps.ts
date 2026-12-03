import type { TreeNodeId } from '../../data/hw-tools/featureTreeTopology';
import { cycleLeafValue, toggleNode, type TreeBuilderState } from './treeBuilderState';
import { emptyTreeInstance, type TreeInstance, type TreeLink } from './treeLinks';

export interface TutorialCanvas {
  trees: TreeInstance[];
  links: TreeLink[];
}

export interface TutorialStep {
  id: string;
  rule: string;
  title: string;
  body: string;
  /** `null` marks an explanatory step, advanced with Next. */
  isDone: ((c: TutorialCanvas) => boolean) | null;
  /** The finished canvas for this step. Fresh objects on every call. */
  goal: () => TutorialCanvas;
}

const NPA = 'Nasal place assimilation';
const DELETION = 'Deletion';
const INSERTION = 'Insertion';
const DONE = 'Done';

const isActive = (t: TreeInstance | undefined, id: TreeNodeId) => t?.state.get(id)?.active ?? false;
const valueOf = (t: TreeInstance | undefined, id: TreeNodeId) => t?.state.get(id)?.value;

// --- Canonical canvases, each built on the one before it --------------------

function tree(n: number, ...edits: ((s: TreeBuilderState) => TreeBuilderState)[]): TreeInstance {
  const base = emptyTreeInstance();
  return { ...base, id: `tutorial-${n}`, state: edits.reduce((s, edit) => edit(s), base.state) };
}

const toggle = (id: TreeNodeId) => (s: TreeBuilderState) => toggleNode(s, id);
/** One click on a cyclable node: nasal gets `+`, C/V/X gets `C`. */
const cycle = (id: TreeNodeId) => (s: TreeBuilderState) => cycleLeafValue(s, id);

const edit = (t: TreeInstance, ...edits: ((s: TreeBuilderState) => TreeBuilderState)[]): TreeInstance => ({
  ...t,
  state: edits.reduce((s, e) => e(s), t.state),
});

const canvas = (trees: TreeInstance[], links: TreeLink[] = []): TutorialCanvas => ({ trees, links });

const npaBottom = () => canvas([tree(1, cycle('nasal'))]);
const npaValues = () => canvas([edit(npaBottom().trees[0], cycle('cvx'))]);
const npaCoronal = () => canvas([edit(npaValues().trees[0], toggle('coronal'))]);
const npaLock = () => canvas([{ ...npaCoronal().trees[0], collapsed: true }]);
const npaSecond = () => canvas([npaLock().trees[0], tree(2, toggle('labial'), cycle('cvx'))]);
const npaAssociate = () =>
  canvas(npaSecond().trees, [
    {
      id: 'tutorial-link',
      from: { treeId: 'tutorial-2', nodeId: 'place' },
      to: { treeId: 'tutorial-1', nodeId: 'supralaryngeal' },
    },
  ]);
const npaDelink = () => {
  const { trees, links } = npaAssociate();
  return canvas([{ ...trees[0], delinkedEdges: new Set<TreeNodeId>(['place']) }, trees[1]], links);
};

const segment = () => canvas([tree(1, cycle('cvx'))]);
const delBoundary = () => canvas([{ ...segment().trees[0], position: 'word-final' as const }]);
const delMark = () => canvas([{ ...delBoundary().trees[0], deleted: true }]);
const insMark = () => canvas([{ ...segment().trees[0], insertedNodes: new Set<TreeNodeId>(['cvx']) }]);

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'npa-bottom',
    rule: NPA,
    title: 'Click a bottom node',
    body: 'We will write the rule that turns /n/ into [m] before /p/. Start with /n/ being nasal: click [nasal]. Clicking a bottom node fills in every node above it, up to C/V/X, and the feature starts at +.',
    isDone: (c) => isActive(c.trees[0], 'nasal'),
    goal: npaBottom,
  },
  {
    id: 'npa-values',
    rule: NPA,
    title: 'Set the values',
    body: '/n/ is a consonant and is [+nasal]. Click C/V/X until it reads C. Each click cycles C, V, X, then removes the tree, so stop at C. [nasal] should read +; clicking it cycles +, −, then removes it.',
    isDone: (c) => valueOf(c.trees[0], 'nasal') === '+' && valueOf(c.trees[0], 'cvx') === 'C',
    goal: npaValues,
  },
  {
    id: 'npa-coronal',
    rule: NPA,
    title: 'Give /n/ its place',
    body: '/n/ is made with the tongue tip. Click Coronal, a daughter node of Place. Place is filled in for you.',
    isDone: (c) => isActive(c.trees[0], 'coronal'),
    goal: npaCoronal,
  },
  {
    id: 'npa-lock',
    rule: NPA,
    title: 'Lock the first tree',
    body: '/n/ is built. Before adding another tree, press “Lock” beside tree 1, above the canvas. It shrinks to the nodes you added, making room for the next one.',
    isDone: (c) => c.trees[0]?.collapsed ?? false,
    goal: npaLock,
  },
  {
    id: 'npa-second',
    rule: NPA,
    title: 'Add the conditioning segment',
    body: 'Press “Add tree”. This second tree is /p/, the following sound that conditions the change. In it, click Labial, then click its C/V/X until it reads C.',
    isDone: (c) => isActive(c.trees[1], 'labial') && valueOf(c.trees[1], 'cvx') === 'C',
    goal: npaSecond,
  },
  {
    id: 'npa-associate',
    rule: NPA,
    title: 'Spread the place of /p/',
    body: '/n/ takes on the place of /p/. Press “Associate”, click Place in the second tree, then Supralaryngeal Node in the first. If you draw a wrong line, click it to remove it.',
    isDone: (c) =>
      c.links.some((l) =>
        [
          [l.from, l.to],
          [l.to, l.from],
        ].some(
          ([a, b]) =>
            a.treeId === c.trees[1]?.id && a.nodeId === 'place' &&
            b.treeId === c.trees[0]?.id && b.nodeId === 'supralaryngeal',
        ),
      ),
    goal: npaAssociate,
  },
  {
    id: 'npa-delink',
    rule: NPA,
    title: 'Delink the old place',
    body: '/n/ loses its own coronal place. Press “Delink”, then click the line between Supralaryngeal Node and Place in the first tree (or Place itself).',
    isDone: (c) => c.trees[0]?.delinkedEdges.has('place') ?? false,
    goal: npaDelink,
  },
  {
    id: 'npa-result',
    rule: NPA,
    title: 'Your first rule',
    body: 'Read it back: the Place of /p/ spreads to /n/, and /n/ is delinked from its own Place. So /n/ becomes [m] before /p/. Press Next to try deletion.',
    isDone: null,
    goal: npaDelink,
  },
  {
    id: 'del-segment',
    rule: DELETION,
    title: 'The segment to delete',
    body: 'Now a rule that deletes a consonant at the end of a word. Click C/V/X once so it reads C.',
    isDone: (c) => valueOf(c.trees[0], 'cvx') === 'C',
    goal: segment,
  },
  {
    id: 'del-boundary',
    rule: DELETION,
    title: 'Say where it happens',
    body: 'The end of the word conditions this rule. In the menu beside tree 1, above the canvas, choose “Word-final”.',
    isDone: (c) => c.trees[0]?.position === 'word-final',
    goal: delBoundary,
  },
  {
    id: 'del-mark',
    rule: DELETION,
    title: 'Delete the segment',
    body: 'Press “Delete”, then click any node in the tree. The circle and arrow to Ø mean the whole segment is lost.',
    isDone: (c) => c.trees[0]?.position === 'word-final' && c.trees[0].deleted,
    goal: delMark,
  },
  {
    id: 'ins-segment',
    rule: INSERTION,
    title: 'The segment to insert',
    body: 'Last, a rule that inserts an epenthetic consonant. Click C/V/X once so it reads C.',
    isDone: (c) => valueOf(c.trees[0], 'cvx') === 'C',
    goal: segment,
  },
  {
    id: 'ins-mark',
    rule: INSERTION,
    title: 'Insert it from Ø',
    body: 'Press “Insert”, then click the C at the top of the tree. The arrow from Ø means the whole segment appears where there was nothing.',
    isDone: (c) => c.trees[0]?.insertedNodes.has('cvx') ?? false,
    goal: insMark,
  },
  {
    id: 'finish',
    rule: DONE,
    title: 'That is every marking',
    body: 'You have built nodes, set values, associated, delinked, deleted and inserted. Exit to get your own trees back.',
    isDone: null,
    goal: insMark,
  },
];

/** The canvas a step starts from. Each new rule starts clean; the finish screen keeps the last result. */
export function canvasBefore(index: number): TutorialCanvas {
  const step = TUTORIAL_STEPS[index];
  const previous = TUTORIAL_STEPS[index - 1];
  if (!previous || (step.rule !== previous.rule && step.rule !== DONE)) return canvas([tree(1)]);
  return previous.goal();
}
