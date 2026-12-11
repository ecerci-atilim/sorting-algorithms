namespace SortLab.Sorts;

// Pancake sort: flip the largest unsorted value to the top, then down into place.
public static class PancakeSort
{
    // Reverses a[0..k] (inclusive), the only way pancake sort changes the array.
    private static void Flip(long[] a, int k)
    {
        for (int i = 0, j = k; i < j; i++, j--)
        {
            (a[i], a[j]) = (a[j], a[i]);
        }
    }

    public static void Sort(long[] a)
    {
        for (int size = a.Length; size > 1; size--)
        {
            int m = 0;
            for (int i = 1; i < size; i++)
            {
                if (a[i] > a[m])
                {
                    m = i;
                }
            }
            if (m != size - 1)
            {
                if (m != 0)
                {
                    Flip(a, m);
                }
                Flip(a, size - 1);
            }
        }
    }
}
