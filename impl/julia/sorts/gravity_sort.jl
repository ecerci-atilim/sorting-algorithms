# Gravity (bead) sort: drop the beads rod by rod, top rod first, toward the end.
function gravity_sort!(a::Vector{Int64})
    n = length(a)
    if n < 2
        return a
    end
    lo, hi = a[1], a[1]
    for i in 2:n
        lo = min(lo, a[i])
        hi = max(hi, a[i])
    end
    keys = zeros(Int64, n)
    cnt = zeros(Int, hi - lo + 1) # cnt[v + 1] = number of keys equal to v
    for i in 1:n
        keys[i] = a[i] - lo
        cnt[keys[i]+1] += 1
    end
    # a[i] stays lo + the number of beads in row i.
    c = 0 # beads on rod t = keys > t
    for t in hi-lo-1:-1:0
        c += cnt[t+2]
        first = n - c + 1
        for i in 1:n
            loses = keys[i] > t
            gains = i >= first
            if loses != gains
                if gains
                    a[i] += 1
                else
                    a[i] -= 1
                end
            end
        end
    end
    return a
end
