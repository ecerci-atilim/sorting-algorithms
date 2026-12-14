# Bottom-up merge sort: merges neighbouring runs of width 1, 2, 4, ... through
# one auxiliary buffer allocated once. Runs are half-open: a[lo:mid-1] and
# a[mid:hi-1].
function merge_sort_bottom_up!(a::Vector{Int64})
    n = length(a)
    buf = zeros(Int64, n)
    width = 1
    while width < n
        lo = 1
        while lo + width <= n
            mid = lo + width
            hi = min(lo + 2 * width, n + 1)
            copyto!(buf, lo, a, lo, hi - lo)
            i, j = lo, mid
            for k in lo:hi-1
                if j >= hi || (i < mid && buf[i] <= buf[j])
                    a[k] = buf[i]
                    i += 1
                else
                    a[k] = buf[j]
                    j += 1
                end
            end
            lo += 2 * width
        end
        width *= 2
    end
    return a
end
