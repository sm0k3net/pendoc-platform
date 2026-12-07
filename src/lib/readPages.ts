// Keep summary counts independent of the default PostgREST response limit.
export async function readPages<T>(
  fetchPage: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const result: T[] = [];
  const size = 250;
  for (let start = 0; ; start += size) {
    const { data, error } = await fetchPage(start, start + size - 1);
    if (error) throw new Error(error.message);
    if (!data) throw new Error('Missing page of records');
    result.push(...data);
    if (data.length < size) return result;
  }
}
