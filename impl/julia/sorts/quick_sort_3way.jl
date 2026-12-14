# Sorts a[lo:hi] (inclusive) with Dijkstra's three-way partition around the
# middle element's value, recursing into the smaller outer part only.
function quick_sort_3way_range!(a::Vector{Int64}, lo::Int, hi::Int)
    while lo < hi
        pivot = a[lo + (hi - lo) ÷ 2]
        lt, i, gt = lo, lo, hi
        while i <= gt
            x = a[i]
            if x < pivot
                if lt != i
                    a[lt], a[i] = a[i], a[lt]
                end
                lt += 1
                i += 1
            elseif x > pivot
                if i != gt
                    a[i], a[gt] = a[gt], a[i]
                end
                gt -= 1
            else
                i += 1
            end
        end
        # a[lo:lt-1] < pivot, a[lt:gt] == pivot, a[gt+1:hi] > pivot
        if lt - lo < hi - gt
            quick_sort_3way_range!(a, lo, lt - 1)
            lo = gt + 1
        else
            quick_sort_3way_range!(a, gt + 1, hi)
            hi = lt - 1
        end
    end
    return a
end

# Quick sort with a three-way (less, equal, greater) partition.
function quick_sort_3way!(a::Vector{Int64})
    quick_sort_3way_range!(a, 1, length(a))
    return a
end
