# Lomuto partition of a[lo:hi] around the middle element, moved to a[hi]
# first. Returns the pivot's final index.
function lomuto_partition!(a::Vector{Int64}, lo::Int, hi::Int)
    m = lo + (hi - lo) ÷ 2
    a[m], a[hi] = a[hi], a[m]
    pivot = a[hi]
    i = lo
    for j in lo:hi-1
        if a[j] < pivot
            if i != j
                a[i], a[j] = a[j], a[i]
            end
            i += 1
        end
    end
    if i != hi
        a[i], a[hi] = a[hi], a[i]
    end
    return i
end

# Sorts a[lo:hi] (inclusive), recursing into the smaller part only.
function lomuto_sort_range!(a::Vector{Int64}, lo::Int, hi::Int)
    while lo < hi
        p = lomuto_partition!(a, lo, hi)
        if p - lo < hi - p
            lomuto_sort_range!(a, lo, p - 1)
            lo = p + 1
        else
            lomuto_sort_range!(a, p + 1, hi)
            hi = p - 1
        end
    end
    return a
end

# Quick sort with Lomuto partitioning and a middle pivot.
function quick_sort_lomuto!(a::Vector{Int64})
    lomuto_sort_range!(a, 1, length(a))
    return a
end
