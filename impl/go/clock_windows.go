//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

// On Windows, time.Now's monotonic clock only advances in ~0.5 ms steps, which
// turns every short sort into 0 ns. QueryPerformanceCounter has ~100 ns ticks.
var (
	kernel32 = syscall.NewLazyDLL("kernel32.dll")
	qpc      = kernel32.NewProc("QueryPerformanceCounter")
	qpf      = kernel32.NewProc("QueryPerformanceFrequency")
	qpcFreq  int64
)

func init() {
	qpf.Call(uintptr(unsafe.Pointer(&qpcFreq)))
}

func ticks() int64 {
	var t int64
	qpc.Call(uintptr(unsafe.Pointer(&t)))
	return t
}

func ticksToNs(d int64) int64 {
	return int64(float64(d) * 1e9 / float64(qpcFreq))
}
