// Go runner for the sortlab contract.
//
// usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>
package main

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"

	"sortlab/sorts"
)

// Add a new algorithm: sorts/<algorithm_id>.go and a row here.
var algorithms = map[string]func([]int64){
	"bubble-sort":           sorts.BubbleSort,
	"cocktail-shaker-sort":  sorts.CocktailShakerSort,
	"gnome-sort":            sorts.GnomeSort,
	"odd-even-sort":         sorts.OddEvenSort,
	"selection-sort":        sorts.SelectionSort,
	"pancake-sort":          sorts.PancakeSort,
	"cycle-sort":            sorts.CycleSort,
	"insertion-sort":        sorts.InsertionSort,
	"binary-insertion-sort": sorts.BinaryInsertionSort,
	"shell-sort":            sorts.ShellSort,
	"comb-sort":             sorts.CombSort,
	"merge-sort":            sorts.MergeSort,
	"merge-sort-bottom-up":  sorts.MergeSortBottomUp,
	"quick-sort-hoare":      sorts.QuickSortHoare,
	"quick-sort-lomuto":     sorts.QuickSortLomuto,
	"quick-sort-3way":       sorts.QuickSort3Way,
	"intro-sort":            sorts.IntroSort,
	"heap-sort":             sorts.HeapSort,
	"counting-sort":         sorts.CountingSort,
	"pigeonhole-sort":       sorts.PigeonholeSort,
	"radix-sort-lsd":        sorts.RadixSortLSD,
	"gravity-sort":          sorts.GravitySort,
	"builtin-sort":          sorts.BuiltinSort,
}

func fail(format string, args ...any) {
	fmt.Fprintf(os.Stderr, format+"\n", args...)
	os.Exit(2)
}

func main() {
	if len(os.Args) != 5 {
		fail("usage: sortlab <algorithm-id> <input-file> <warmups> <repeats>")
	}
	sort, ok := algorithms[os.Args[1]]
	if !ok {
		fail("unknown algorithm: %s", os.Args[1])
	}
	warmups, err := strconv.Atoi(os.Args[3])
	if err != nil {
		fail("warmups must be a number")
	}
	repeats, err := strconv.Atoi(os.Args[4])
	if err != nil {
		fail("repeats must be a number")
	}

	raw, err := os.ReadFile(os.Args[2])
	if err != nil {
		fail("cannot open %s: %v", os.Args[2], err)
	}
	fields := strings.Fields(string(raw))
	data := make([]int64, len(fields))
	for i, f := range fields {
		v, err := strconv.ParseInt(f, 10, 64)
		if err != nil {
			fail("not an integer: %s", f)
		}
		data[i] = v
	}

	a := make([]int64, len(data))
	for w := 0; w < warmups; w++ {
		copy(a, data)
		sort(a)
	}
	copy(a, data)
	times := make([]string, 0, repeats)
	for r := 0; r < repeats; r++ {
		copy(a, data)
		start := ticks() // see clock_*.go
		sort(a)
		times = append(times, strconv.FormatInt(ticksToNs(ticks()-start), 10))
	}

	out := bufio.NewWriter(os.Stdout)
	defer out.Flush()
	out.WriteString(strings.Join(times, " "))
	out.WriteByte('\n')
	for i, v := range a {
		if i > 0 {
			out.WriteByte(' ')
		}
		out.WriteString(strconv.FormatInt(v, 10))
	}
	out.WriteByte('\n')
}
