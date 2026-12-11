namespace SortLab.Sorts;

// Heap sort: Floyd heap construction, then repeated root extraction.
public static class HeapSort
{
    // Moves a[i] down the max-heap a[0..n) until both children are not larger.
    private static void SiftDown(long[] a, int i, int n)
    {
        while (true)
        {
            int child = 2 * i + 1;
            if (child >= n)
            {
                return;
            }
            if (child + 1 < n && a[child + 1] > a[child])
            {
                child++;
            }
            if (a[child] <= a[i])
            {
                return;
            }
            (a[i], a[child]) = (a[child], a[i]);
            i = child;
        }
    }

    public static void Sort(long[] a)
    {
        int n = a.Length;
        for (int i = n / 2 - 1; i >= 0; i--)
        {
            SiftDown(a, i, n);
        }
        for (int end = n - 1; end > 0; end--)
        {
            (a[0], a[end]) = (a[end], a[0]);
            SiftDown(a, 0, end);
        }
    }
}
