namespace SortLab.Sorts;

// Cocktail shaker sort: bubble sort with passes alternating forward and backward.
public static class CocktailShakerSort
{
    public static void Sort(long[] a)
    {
        int lo = 0, hi = a.Length - 1;
        while (lo < hi)
        {
            bool swapped = false;
            for (int j = lo; j < hi; j++)
            {
                if (a[j] > a[j + 1])
                {
                    (a[j], a[j + 1]) = (a[j + 1], a[j]);
                    swapped = true;
                }
            }
            hi--;
            if (!swapped)
            {
                break;
            }
            swapped = false;
            for (int j = hi - 1; j >= lo; j--)
            {
                if (a[j] > a[j + 1])
                {
                    (a[j], a[j + 1]) = (a[j + 1], a[j]);
                    swapped = true;
                }
            }
            lo++;
            if (!swapped)
            {
                break;
            }
        }
    }
}
