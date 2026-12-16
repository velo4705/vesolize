import type { LanguageCartridge } from '../../types/cartridge';
import { JqStage } from './JqStage';
import { compileJqTrace, type JqMachineState } from './interpreter';

const sampleJson = JSON.stringify(
  {
    team: 'vesolize',
    items: [
      { name: 'Ada', active: true, score: 42 },
      { name: 'Grace', active: false, score: 18 },
      { name: 'Linus', active: true, score: 27 },
    ],
    meta: { count: 3, tags: ['compiler', 'stack'] },
  },
  null,
  2,
);

export const jqCartridge: LanguageCartridge<JqMachineState> = {
  id: 'jq',
  name: 'jq Stream',
  category: 'low-level',
  difficulty: 'beginner',
  dsaConceptTag: 'JSON Tree & Pipe Filters',
  summary:
    'jq filters transform JSON through a pipeline. Each stage receives the output of the one before it, and stages like select and map can fan out or filter values.',
  dsaTakeaway:
    'Pipelines compose functions over a stream of values. Field access is object lookup, [] is iteration, select is a predicate, and map is a higher-order transform.',
  acceptsInput: true,
  inputLabel: 'JSON input',
  inputPlaceholder: '{"items": [1, 2, 3]}',
  inputHint: 'Edit the JSON document that the filter runs against.',
  defaultInputOpen: true,
  cheatSheet: [
    {
      command: '.foo',
      label: 'Field access',
      description: 'Read a key from an object.',
      trySnippet: '.team',
      tryInput: sampleJson,
      displaySnippet: '.team',
    },
    {
      command: '.items[]',
      label: 'Iterate an array',
      description: 'Emit each array element as a separate value.',
      trySnippet: '.items[]',
      tryInput: sampleJson,
      displaySnippet: '.items[]',
    },
    {
      command: '.[0:2]',
      label: 'Slice',
      description: 'Keep a range of an array or string.',
      trySnippet: '.items[0:2]',
      tryInput: sampleJson,
      displaySnippet: '.items[0:2]',
    },
    {
      command: 'select(...)',
      label: 'Filter',
      description: 'Keep only values where the condition is true.',
      trySnippet: '.items[] | select(.active)',
      tryInput: sampleJson,
      displaySnippet: '.items[] | select(.active)',
    },
    {
      command: 'map(...)',
      label: 'Transform',
      description: 'Apply an expression to every array element.',
      trySnippet: '.items | map(.score)',
      tryInput: sampleJson,
      displaySnippet: '.items | map(.score)',
    },
    {
      command: 'length',
      label: 'Count',
      description: 'Return the size of an array, object, or string.',
      trySnippet: '.items | length',
      tryInput: sampleJson,
      displaySnippet: '.items | length',
    },
    {
      command: 'keys',
      label: 'Keys',
      description: 'List object keys or array indices.',
      trySnippet: '.meta | keys',
      tryInput: sampleJson,
      displaySnippet: '.meta | keys',
    },
    {
      command: '|',
      label: 'Pipe',
      description: 'Send every output of one stage into the next.',
      trySnippet: '.items[] | .name',
      tryInput: sampleJson,
      displaySnippet: '.items[] | .name',
    },
  ],
  examples: [
    {
      id: 'nested-names',
      title: 'Extract Nested Names',
      description: 'Iterate the items array and read name from each object.',
      code: '.items[].name',
      input: sampleJson,
    },
    {
      id: 'active-items',
      title: 'Filter Active Items (select)',
      description: 'select keeps only the items whose active field is true. The rest are marked as filtered.',
      code: '.items[] | select(.active)',
      input: sampleJson,
    },
    {
      id: 'transform-array',
      title: 'Transform Array (map)',
      description: 'map applies .name to every item and collects the results into a new array.',
      code: '.items | map(.name)',
      input: sampleJson,
    },
    {
      id: 'count-keys',
      title: 'Count & Keys Summary',
      description: 'keys lists the fields in the meta object.',
      code: '.meta | keys',
      input: sampleJson,
    },
  ],
  compileTrace: compileJqTrace,
  StageComponent: JqStage,
};
