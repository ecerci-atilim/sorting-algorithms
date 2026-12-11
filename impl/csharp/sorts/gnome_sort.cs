namespace SortLab.Sorts;

// Gnome sort: step forward while the pair is in order, otherwise swap and step back.
public static class GnomeSort
{
    public static void Sort(long[] a)
    {
        int n = a.Length;
        int i = 0;
        while (i < n)
        {
            if (i == 0 || a[i - 1] <= a[i])
            {
                i++;
            }
            else
            {
                (a[i - 1], a[i]) = (a[i], a[i - 1]);
                i--;
            }
        }
    }
}
