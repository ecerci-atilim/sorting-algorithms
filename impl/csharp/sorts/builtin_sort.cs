using System;

namespace SortLab.Sorts;

// C#'s own sort: Array.Sort on a long[], an introspective sort.
public static class BuiltinSort
{
    public static void Sort(long[] a)
    {
        Array.Sort(a);
    }
}
