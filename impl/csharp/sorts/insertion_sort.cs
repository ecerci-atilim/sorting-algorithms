namespace SortLab.Sorts;

// Insertion sort that shifts larger elements right instead of swapping.
public static class InsertionSort
{
    public static void Sort(long[] a)
    {
        for (int i = 1; i < a.Length; i++)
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
