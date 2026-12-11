# Cocktail shaker sort: bubble sort with passes alternating forward and backward.
function cocktail_shaker_sort!(a::Vector{Int64})
    lo, hi = 1, length(a)
    while lo < hi
        swapped = false
        for j in lo:hi-1
            if a[j] > a[j+1]
                a[j], a[j+1] = a[j+1], a[j]
                swapped = true
            end
        end
        hi -= 1
        swapped || break
        swapped = false
        for j in hi-1:-1:lo
            if a[j] > a[j+1]
                a[j], a[j+1] = a[j+1], a[j]
                swapped = true
            end
        end
        lo += 1
        swapped || break
    end
    return a
end
