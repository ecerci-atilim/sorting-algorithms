# Final position of item: start plus the number of smaller values after start.
function cycle_place(a::Vector{Int64}, start::Int, item::Int64)
    pos = start
    for i in start+1:length(a)
        if a[i] < item
            pos += 1
        end
    end
    return pos
end

# Cycle sort: follow each permutation cycle, writing every value straight into place.
function cycle_sort!(a::Vector{Int64})
    for start in 1:length(a)-1
        item = a[start]
        pos = cycle_place(a, start, item)
        if pos == start
            continue
        end
        while item == a[pos]
            pos += 1
        end
        a[pos], item = item, a[pos]
        while pos != start
            pos = cycle_place(a, start, item)
            while item == a[pos]
                pos += 1
            end
            a[pos], item = item, a[pos]
        end
    end
    return a
end
