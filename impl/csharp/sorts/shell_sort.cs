namespace SortLab.Sorts;

// Shell sort with Knuth's gap sequence 1, 4, 13, 40, ...
public static class ShellSort
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        int h = 1;
        while (h < n / 3)
        {
            h = 3 * h + 1;
        }
        for (; h >= 1; h /= 3)
        {
            for (int i = h; i < n; i++)
            {
                long key = a[i];
                int j = i;
                while (j >= h && a[j - h] > key)
                {
                    a[j] = a[j - h];
                    j -= h;
                }
                a[j] = key;
            }
        }
    }
}
