import { parsePagination } from '../../src/shared/utils/pagination';

describe('parsePagination', () => {
  it('uses safe defaults when the query is empty', () => {
    expect(parsePagination({})).toEqual({
      page: 1,
      limit: 20,
      offset: 0,
      sortBy: 'created_at',
      sortOrder: 'desc',
    });
  });

  it('computes the offset from page and limit', () => {
    expect(parsePagination({ page: 3, limit: 25 })).toMatchObject({
      page: 3,
      limit: 25,
      offset: 50,
    });
  });

  it('clamps invalid and out-of-range values', () => {
    expect(parsePagination({ page: -4, limit: 5000 })).toMatchObject({ page: 1, limit: 100 });
    expect(parsePagination({ page: 0, limit: 0 })).toMatchObject({ page: 1, limit: 20 });
  });

  it('honours asc sorting, a custom sort field and a custom default', () => {
    expect(parsePagination({ sortBy: 'asking_price', sortOrder: 'asc' })).toMatchObject({
      sortBy: 'asking_price',
      sortOrder: 'asc',
    });
    expect(parsePagination({}, 'updated_at').sortBy).toBe('updated_at');
    expect(parsePagination({ sortOrder: 'sideways' as never }).sortOrder).toBe('desc');
  });
});
