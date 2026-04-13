import { useMemo } from 'react';

const useSort = (data, sortOption) => {
  const sortedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const [sortBy, sortOrder] = sortOption.split('-');

    return [...data].sort((a, b) => {
      if (sortBy === 'name') {
        const comparison = a.title.localeCompare(b.title);
        return sortOrder === 'asc' ? comparison : -comparison;
      }

      if (sortBy === 'price') {
        return sortOrder === 'asc' ? a.price - b.price : b.price - a.price;
      }

      return 0;
    });
  }, [data, sortOption]);

  return sortedData;
};

export default useSort;
