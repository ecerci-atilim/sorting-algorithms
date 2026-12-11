namespace SortLab.Sorts;

// Selection sort: swap the first minimum of a[i..n) into position i.
public static class SelectionSort
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        for (int i = 0; i < n - 1; i++)
        {
            int m = i;
            for (int j = i + 1; j < n; j++)
            {
                if (a[j] < a[m])
                {
                    m = j;
                }
            }
            if (m != i)
            {
                (a[i], a[m]) = (a[m], a[i]);
            }
        }
    }
}
