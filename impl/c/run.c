/* C runner for the sortlab contract.
 *
 * usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>
 */
#if !defined(_WIN32)
#define _POSIX_C_SOURCE 200809L
#endif

#include <inttypes.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "sorts.h"

typedef void (*sort_fn)(int64_t *a, size_t n);

static const struct {
    const char *id;
    sort_fn fn;
} ALGORITHMS[] = {
    {"bubble-sort", bubble_sort},
    {"cocktail-shaker-sort", cocktail_shaker_sort},
    {"gnome-sort", gnome_sort},
    {"odd-even-sort", odd_even_sort},
    {"selection-sort", selection_sort},
    {"pancake-sort", pancake_sort},
    {"cycle-sort", cycle_sort},
    {"insertion-sort", insertion_sort},
    {"binary-insertion-sort", binary_insertion_sort},
    {"shell-sort", shell_sort},
    {"comb-sort", comb_sort},
    {"merge-sort", merge_sort},
    {"merge-sort-bottom-up", merge_sort_bottom_up},
    {"quick-sort-hoare", quick_sort_hoare},
    {"quick-sort-lomuto", quick_sort_lomuto},
    {"quick-sort-3way", quick_sort_3way},
    {"intro-sort", intro_sort},
    {"heap-sort", heap_sort},
    {"counting-sort", counting_sort},
    {"pigeonhole-sort", pigeonhole_sort},
    {"radix-sort-lsd", radix_sort_lsd},
    {"gravity-sort", gravity_sort},
    {"builtin-sort", builtin_sort},
};

#ifdef _WIN32
#include <windows.h>
static int64_t now_ticks(void) {
    LARGE_INTEGER t;
    QueryPerformanceCounter(&t);
    return t.QuadPart;
}
static int64_t ticks_to_ns(int64_t ticks) {
    LARGE_INTEGER freq;
    QueryPerformanceFrequency(&freq);
    return (int64_t)((double)ticks * 1e9 / (double)freq.QuadPart);
}
#else
#include <time.h>
static int64_t now_ticks(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (int64_t)ts.tv_sec * 1000000000 + ts.tv_nsec;
}
static int64_t ticks_to_ns(int64_t ticks) { return ticks; }
#endif

static void *xmalloc(size_t size) {
    void *p = malloc(size ? size : 1);
    if (!p) {
        fprintf(stderr, "out of memory\n");
        exit(1);
    }
    return p;
}

static int64_t *read_values(const char *path, size_t *n_out) {
    FILE *f = fopen(path, "r");
    if (!f) {
        fprintf(stderr, "cannot open %s\n", path);
        exit(2);
    }
    size_t cap = 1024, n = 0;
    int64_t *a = xmalloc(cap * sizeof *a);
    int64_t v;
    while (fscanf(f, "%" SCNd64, &v) == 1) {
        if (n == cap) {
            cap *= 2;
            a = realloc(a, cap * sizeof *a);
            if (!a) {
                fprintf(stderr, "out of memory\n");
                exit(1);
            }
        }
        a[n++] = v;
    }
    fclose(f);
    *n_out = n;
    return a;
}

int main(int argc, char **argv) {
    if (argc != 5) {
        fprintf(stderr, "usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>\n");
        return 2;
    }
    sort_fn sort = NULL;
    for (size_t i = 0; i < sizeof ALGORITHMS / sizeof ALGORITHMS[0]; i++) {
        if (strcmp(ALGORITHMS[i].id, argv[1]) == 0) sort = ALGORITHMS[i].fn;
    }
    if (!sort) {
        fprintf(stderr, "unknown algorithm: %s\n", argv[1]);
        return 2;
    }
    int warmups = atoi(argv[3]);
    int repeats = atoi(argv[4]);

    size_t n;
    int64_t *data = read_values(argv[2], &n);
    int64_t *a = xmalloc(n * sizeof *a);
    int64_t *times = xmalloc((size_t)(repeats > 0 ? repeats : 1) * sizeof *times);

    for (int w = 0; w < warmups; w++) {
        memcpy(a, data, n * sizeof *a);
        sort(a, n);
    }
    memcpy(a, data, n * sizeof *a);
    for (int r = 0; r < repeats; r++) {
        memcpy(a, data, n * sizeof *a);
        int64_t start = now_ticks();
        sort(a, n);
        times[r] = ticks_to_ns(now_ticks() - start);
    }

    static char outbuf[1 << 16];
    setvbuf(stdout, outbuf, _IOFBF, sizeof outbuf);
    for (int r = 0; r < repeats; r++) printf(r ? " %" PRId64 : "%" PRId64, times[r]);
    printf("\n");
    for (size_t i = 0; i < n; i++) printf(i ? " %" PRId64 : "%" PRId64, a[i]);
    printf("\n");

    free(times);
    free(a);
    free(data);
    return 0;
}
