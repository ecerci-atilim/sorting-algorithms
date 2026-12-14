# Binary insertion sort: binary search for the insertion point, then shift
# the larger elements right one at a time.
function binary_insertion_sort!(a::Vector{Int64})
    for i in 2:length(a)
        key = a[i]
        # First position in a[1:i-1] whose value is greater than key (i if none).
        lo, hi = 1, i
        while lo < hi
            mid = lo + (hi - lo) ÷ 2
            if key < a[mid]
                hi = mid
            else
                lo = mid + 1
            end
        end
        for j in i:-1:lo+1
            a[j] = a[j-1]
        end
        a[lo] = key
    end
    return a
end
