function a = insertion_sort(a)
%INSERTION_SORT Insertion sort that shifts larger elements right instead of swapping.
for i = 2:numel(a)
    key = a(i);
    j = i - 1;
    while j >= 1 && a(j) > key
        a(j+1) = a(j);
        j = j - 1;
    end
    a(j+1) = key;
end
end
