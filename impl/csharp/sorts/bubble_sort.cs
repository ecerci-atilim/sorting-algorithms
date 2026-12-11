namespace SortLab.Sorts;

// Bubble sort with early exit; pass p scans a[0 .. n-1-p).
public static class BubbleSort
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        for (int p = 0; p < n - 1; p++)
        {
            bool swapped = false;
            for (int j = 0; j < n - 1 - p; j++)
            {
                if (a[j] > a[j + 1])
                {
                    (a[j], a[j + 1]) = (a[j + 1], a[j]);
                    swapped = true;
                }
            }
            if (!swapped)
            {
                break;
            }
        }
    }
}
