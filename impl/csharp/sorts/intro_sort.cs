namespace SortLab.Sorts;

// Intro sort: quick sort with a median-of-three pivot and Hoare partitioning that falls back
// to heap sort past a depth of 2 * floor(log2 n), leaving ranges of 16 or fewer elements for
// one insertion sort pass at the end.
public static class IntroSort
{
    // Ranges this size or smaller are left for the final insertion sort.
    private const int Small = 16;

    // heap-sort's sift-down on the max-heap a[lo..lo+n), heap index k at a[lo + k].
    private static void SiftDown(long[] a, int lo, int i, int n)
    {
        while (true)
        {
            int child = 2 * i + 1;
            if (child >= n)
            {
                return;
            }
            if (child + 1 < n && a[lo + child + 1] > a[lo + child])
            {
                child++;
            }
            if (a[lo + child] <= a[lo + i])
            {
                return;
            }
            (a[lo + i], a[lo + child]) = (a[lo + child], a[lo + i]);
            i = child;
        }
    }

    // heap-sort on a[lo..hi] (inclusive).
    private static void HeapSort(long[] a, int lo, int hi)
    {
        int n = hi - lo + 1;
        for (int i = n / 2 - 1; i >= 0; i--)
        {
            SiftDown(a, lo, i, n);
        }
        for (int end = n - 1; end > 0; end--)
        {
            (a[lo], a[lo + end]) = (a[lo + end], a[lo]);
            SiftDown(a, lo, 0, end);
        }
    }

    // Hoare partition of a[lo..hi] around the value pivot, as in quick-sort-hoare.
    private static int Partition(long[] a, int lo, int hi, long pivot)
    {
        int i = lo - 1, j = hi + 1;
        while (true)
        {
            do
            {
                i++;
            } while (a[i] < pivot);
            do
            {
                j--;
            } while (a[j] > pivot);
            if (i >= j)
            {
                return j;
            }
            (a[i], a[j]) = (a[j], a[i]);
        }
    }

    // Quick sorts a[lo..hi] (inclusive) down to ranges of Small or fewer elements.
    private static void Loop(long[] a, int lo, int hi, int depth)
    {
        while (hi - lo + 1 > Small)
        {
            if (depth == 0)
            {
                HeapSort(a, lo, hi);
                return;
            }
            depth--;
            int mid = lo + (hi - lo) / 2;
            long x = a[lo], y = a[mid], z = a[hi];
            long pivot;
            if (x < y)
            {
                pivot = y < z ? y : (x < z ? z : x);
            }
            else
            {
                pivot = x < z ? x : (y < z ? z : y);
            }
            int p = Partition(a, lo, hi, pivot);
            if (p - lo < hi - p)
            {
                Loop(a, lo, p, depth);
                lo = p + 1;
            }
            else
            {
                Loop(a, p + 1, hi, depth);
                hi = p;
            }
        }
    }

    public static void Sort(long[] a)
    {
        int n = a.Length;
        if (n < 2)
        {
            return;
        }
        int lg = 0;
        for (int m = n; m > 1; m /= 2)
        {
            lg++;
        }
        Loop(a, 0, n - 1, 2 * lg);
        // The final pass is insertion-sort over the whole array.
        for (int i = 1; i < n; i++)
        {
            long key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > key)
            {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = key;
        }
    }
}
