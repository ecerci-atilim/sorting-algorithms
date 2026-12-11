# Sorts a[lo:hi-1] (half-open lo..hi) using buf as scratch space.
function merge_sort_range!(a::Vector{Int64}, buf::Vector{Int64}, lo::Int, hi::Int)
    if hi - lo < 2
        return a
    end
    mid = lo + (hi - lo) ÷ 2
    merge_sort_range!(a, buf, lo, mid)
    merge_sort_range!(a, buf, mid, hi)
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
    return a
end

# Top-down merge sort with one auxiliary buffer allocated once.
function merge_sort!(a::Vector{Int64})
    n = length(a)
    if n < 2
        return a
    end
    buf = zeros(Int64, n)
    merge_sort_range!(a, buf, 1, n + 1)
    return a
end
