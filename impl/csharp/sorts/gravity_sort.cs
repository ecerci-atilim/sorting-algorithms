namespace SortLab.Sorts;

// Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end.
public static class GravitySort
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        if (n < 2)
        {
            return;
        }
        long lo = a[0], hi = a[0];
        for (int i = 1; i < n; i++)
        {
            if (a[i] < lo)
            {
                lo = a[i];
            }
            if (a[i] > hi)
            {
                hi = a[i];
            }
        }
        long[] keys = new long[n];
        int[] cnt = new int[hi - lo + 1]; // cnt[v] = number of keys equal to v
        for (int i = 0; i < n; i++)
        {
            keys[i] = a[i] - lo;
            cnt[(int)keys[i]]++;
        }
        // a[i] stays lo + the number of beads in row i.
        int c = 0; // beads on rod t = keys > t
        for (long t = hi - lo - 1; t >= 0; t--)
        {
            c += cnt[(int)(t + 1)];
            int first = n - c;
            for (int i = 0; i < n; i++)
            {
                bool loses = keys[i] > t;
                bool gains = i >= first;
                if (loses != gains)
                {
                    if (gains)
                    {
                        a[i]++;
                    }
                    else
                    {
                        a[i]--;
                    }
                }
            }
        }
    }
}
