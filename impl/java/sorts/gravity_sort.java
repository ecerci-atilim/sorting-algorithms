/** Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end. */
final class GravitySort {
    private GravitySort() {}

    static void sort(long[] a) {
        int n = a.length;
        if (n < 2) {
            return;
        }
        long lo = a[0];
        long hi = a[0];
        for (int i = 1; i < n; i++) {
            lo = Math.min(lo, a[i]);
            hi = Math.max(hi, a[i]);
        }
        long[] keys = new long[n];
        int[] cnt = new int[Math.toIntExact(hi - lo + 1)]; // cnt[v] = number of keys equal to v
        for (int i = 0; i < n; i++) {
            keys[i] = a[i] - lo;
            cnt[(int) keys[i]]++;
        }
        // a[i] stays lo + the number of beads in row i.
        int c = 0; // beads on rod t = keys > t
        for (long t = hi - lo - 1; t >= 0; t--) {
            c += cnt[(int) t + 1];
            int first = n - c;
            for (int i = 0; i < n; i++) {
                boolean loses = keys[i] > t;
                boolean gains = i >= first;
                if (loses != gains) {
                    a[i] += gains ? 1 : -1;
                }
            }
        }
    }
}
