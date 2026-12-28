import { splitColumns } from '@/lib/gallery';

const items = (...heights: number[]) => heights.map((height, id) => ({ id, height }));
const ids = (columns: { id: number }[][]) => columns.map((column) => column.map(({ id }) => id));

test('fills the shorter column first', () => {
  expect(ids(splitColumns(items(180, 210, 210, 180)))).toEqual([
    [0, 2],
    [1, 3],
  ]);
  expect(ids(splitColumns(items(300, 100, 100, 50)))).toEqual([[0], [1, 2, 3]]);
});

test('works with one item or none', () => {
  expect(ids(splitColumns(items(100)))).toEqual([[0], []]);
  expect(ids(splitColumns([]))).toEqual([[], []]);
});
