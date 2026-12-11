# Pigeonhole sort: one list per possible value, emptied back in key order.
function pigeonhole_sort!(a::Vector{Int64})
    n = length(a)
    if n < 2
        return a
    end
    lo, hi = a[1], a[1]
    for i in 2:n
        lo = min(lo, a[i])
        hi = max(hi, a[i])
    end
    holes = [Int64[] for _ in 1:hi-lo+1]
    for i in 1:n
        push!(holes[a[i]-lo+1], a[i])
    end
    k = 1
    for hole in holes
        for x in hole
            a[k] = x
            k += 1
        end
    end
    return a
end
