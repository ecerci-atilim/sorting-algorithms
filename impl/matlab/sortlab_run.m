function sortlab_run(algoId, inputFile, warmups, repeats)
%SORTLAB_RUN Run one sort under the runner contract and print the result.
%   sortlab_run('heap-sort', 'input.txt', 1, 3)   or   sortlab_run heap-sort input.txt 1 3
%   For use by hand from MATLAB; tools/sortlab.py goes through sortlab_batch.
%   An unknown algorithm raises an error instead of exiting with code 2.
if ischar(warmups), warmups = str2double(warmups); end
if ischar(repeats), repeats = str2double(repeats); end
addpath(fullfile(fileparts(mfilename('fullpath')), 'sorts'));
fprintf('%s', sortlab_job(algoId, inputFile, warmups, repeats));
end
