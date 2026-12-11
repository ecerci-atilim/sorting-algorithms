# Hoare partition of a[lo:hi] around the middle element's value.
function hoare_partition!(a::Vector{Int64}, lo::Int, hi::Int)
    pivot = a[lo + (hi - lo) ÷ 2]
    i, j = lo - 1, hi + 1
    while true
        i += 1
        while a[i] < pivot
            i += 1
        end
        j -= 1
        while a[j] > pivot
            j -= 1
        end
        if i >= j
            return j
        end
        a[i], a[j] = a[j], a[i]
    end
end

# Sorts a[lo:hi] (inclusive), recursing into the smaller part only.
function quick_sort_range!(a::Vector{Int64}, lo::Int, hi::Int)
    while lo < hi
        p = hoare_partition!(a, lo, hi)
        if p - lo < hi - p
            quick_sort_range!(a, lo, p)
            lo = p + 1
        else
            quick_sort_range!(a, p + 1, hi)
            hi = p
        end
    end
    return a
end

# Quick sort with Hoare partitioning and a middle pivot.
function quick_sort_hoare!(a::Vector{Int64})
    quick_sort_range!(a, 1, length(a))
    return a
end
